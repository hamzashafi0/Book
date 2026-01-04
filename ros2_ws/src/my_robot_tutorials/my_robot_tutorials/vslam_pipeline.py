#!/usr/bin/env python3

"""
Visual Simultaneous Localization and Mapping (VSLAM) Pipeline

This module implements a VSLAM pipeline for humanoid robots using Isaac ROS.
The pipeline processes visual data to estimate robot pose and build a map of the environment.
"""

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from geometry_msgs.msg import PoseStamped, TransformStamped
from nav_msgs.msg import Odometry
from visualization_msgs.msg import Marker, MarkerArray
from tf2_ros import TransformBroadcaster
import cv2
from cv_bridge import CvBridge
import numpy as np
import tf2_ros
import tf_transformations
from message_filters import ApproximateTimeSynchronizer, Subscriber
import message_filters
from std_msgs.msg import Header
from builtin_interfaces.msg import Time


class VSLAMNode(Node):
    """
    VSLAM node that processes camera images to estimate robot pose and build a map.
    """
    def __init__(self):
        super().__init__('vslam_pipeline')

        # Initialize CV bridge
        self.cv_bridge = CvBridge()

        # Parameters
        self.declare_parameter('camera_topic', '/camera/image_raw')
        self.declare_parameter('camera_info_topic', '/camera/camera_info')
        self.declare_parameter('map_frame', 'map')
        self.declare_parameter('odom_frame', 'odom')
        self.declare_parameter('base_frame', 'base_link')
        self.declare_parameter('feature_detector', 'orb')
        self.declare_parameter('max_features', 1000)
        self.declare_parameter('matching_threshold', 0.75)

        # Get parameters
        self.camera_topic = self.get_parameter('camera_topic').value
        self.camera_info_topic = self.get_parameter('camera_info_topic').value
        self.map_frame = self.get_parameter('map_frame').value
        self.odom_frame = self.get_parameter('odom_frame').value
        self.base_frame = self.get_parameter('base_frame').value
        self.feature_detector_type = self.get_parameter('feature_detector').value
        self.max_features = self.get_parameter('max_features').value
        self.matching_threshold = self.get_parameter('matching_threshold').value

        # Initialize feature detector based on parameter
        if self.feature_detector_type.lower() == 'sift':
            self.feature_detector = cv2.SIFT_create()
        elif self.feature_detector_type.lower() == 'surf':
            # Note: SURF is not available in open-source OpenCV due to patent issues
            self.get_logger().warn("SURF not available, using ORB instead")
            self.feature_detector = cv2.ORB_create(nfeatures=self.max_features)
        else:  # Default to ORB
            self.feature_detector = cv2.ORB_create(nfeatures=self.max_features)

        # Publishers
        self.odom_publisher = self.create_publisher(Odometry, 'vslam/odometry', 10)
        self.pose_publisher = self.create_publisher(PoseStamped, 'vslam/pose', 10)
        self.map_publisher = self.create_publisher(MarkerArray, 'vslam/map', 10)
        self.tf_broadcaster = TransformBroadcaster(self)

        # Subscribers
        self.image_sub = Subscriber(self, Image, self.camera_topic)
        self.info_sub = Subscriber(self, CameraInfo, self.camera_info_topic)

        # Synchronize image and camera info
        self.ts = ApproximateTimeSynchronizer(
            [self.image_sub, self.info_sub],
            queue_size=10,
            slop=0.1
        )
        self.ts.registerCallback(self.image_callback)

        # VSLAM state variables
        self.previous_frame = None
        self.previous_keypoints = None
        self.previous_descriptors = None
        self.current_pose = np.eye(4)  # 4x4 identity matrix
        self.map_points = []  # 3D points in the map
        self.frame_count = 0
        self.initialized = False

        # Camera parameters (will be updated from camera info)
        self.camera_matrix = None
        self.distortion_coeffs = None

        self.get_logger().info('VSLAM Pipeline initialized')

    def image_callback(self, image_msg, info_msg):
        """
        Process synchronized image and camera info messages.
        """
        try:
            # Convert ROS image to OpenCV
            cv_image = self.cv_bridge.imgmsg_to_cv2(image_msg, desired_encoding='bgr8')
        except Exception as e:
            self.get_logger().error(f'Error converting image: {e}')
            return

        # Update camera parameters if needed
        if self.camera_matrix is None:
            self.camera_matrix = np.array(info_msg.k).reshape(3, 3)
            self.distortion_coeffs = np.array(info_msg.d)

        # Process the frame through VSLAM pipeline
        self.process_frame(cv_image, image_msg.header.stamp)

    def process_frame(self, current_frame, timestamp):
        """
        Main VSLAM processing pipeline.
        """
        # Convert to grayscale
        gray_frame = cv2.cvtColor(current_frame, cv2.COLOR_BGR2GRAY)

        # Detect features
        keypoints, descriptors = self.feature_detector.detectAndCompute(gray_frame, None)

        if descriptors is None:
            self.get_logger().warn('No features detected in current frame')
            return

        if not self.initialized:
            # Initialize VSLAM with first frame
            self.initialize_vslam(gray_frame, keypoints, descriptors)
            return

        # Match features with previous frame
        matched_kp1, matched_kp2 = self.match_features(
            self.previous_frame, gray_frame,
            self.previous_keypoints, keypoints,
            self.previous_descriptors, descriptors
        )

        if len(matched_kp1) < 10:  # Need minimum matches for pose estimation
            self.get_logger().warn(f'Insufficient matches: {len(matched_kp1)}')
            # Update previous frame and continue
            self.previous_frame = gray_frame
            self.previous_keypoints = keypoints
            self.previous_descriptors = descriptors
            return

        # Estimate motion using essential matrix
        try:
            motion_transform = self.estimate_motion(matched_kp1, matched_kp2)
        except Exception as e:
            self.get_logger().warn(f'Could not estimate motion: {e}')
            # Update previous frame and continue
            self.previous_frame = gray_frame
            self.previous_keypoints = keypoints
            self.previous_descriptors = descriptors
            return

        # Update current pose
        self.current_pose = self.current_pose @ motion_transform

        # Publish odometry and pose
        self.publish_odometry(timestamp)
        self.publish_pose(timestamp)

        # Update map (simplified: just store some key points)
        self.update_map(keypoints, gray_frame)

        # Update previous frame data
        self.previous_frame = gray_frame
        self.previous_keypoints = keypoints
        self.previous_descriptors = descriptors
        self.frame_count += 1

    def initialize_vslam(self, frame, keypoints, descriptors):
        """
        Initialize VSLAM with first frame.
        """
        self.previous_frame = frame
        self.previous_keypoints = keypoints
        self.previous_descriptors = descriptors
        self.initialized = True
        self.get_logger().info('VSLAM initialized with first frame')

    def match_features(self, prev_frame, curr_frame, prev_kp, curr_kp, prev_desc, curr_desc):
        """
        Match features between previous and current frames using FLANN matcher.
        """
        # Create FLANN matcher
        FLANN_INDEX_LSH = 6
        index_params = dict(algorithm=FLANN_INDEX_LSH, table_number=6, key_size=12, multi_probe_level=1)
        search_params = dict(checks=50)
        flann = cv2.FlannBasedMatcher(index_params, search_params)

        try:
            matches = flann.knnMatch(prev_desc, curr_desc, k=2)
        except cv2.error:
            # Fallback to brute force matcher if FLANN fails
            bf = cv2.BFMatcher()
            matches = bf.knnMatch(prev_desc, curr_desc, k=2)

        # Apply Lowe's ratio test
        good_matches = []
        for match_pair in matches:
            if len(match_pair) == 2:
                m, n = match_pair
                if m.distance < self.matching_threshold * n.distance:
                    good_matches.append(m)

        # Extract matched keypoints
        matched_kp1 = []
        matched_kp2 = []

        for match in good_matches:
            prev_pt = (int(prev_kp[match.queryIdx].pt[0]), int(prev_kp[match.queryIdx].pt[1]))
            curr_pt = (int(curr_kp[match.trainIdx].pt[0]), int(curr_kp[match.trainIdx].pt[1]))
            matched_kp1.append(prev_pt)
            matched_kp2.append(curr_pt)

        return np.array(matched_kp1), np.array(matched_kp2)

    def estimate_motion(self, prev_points, curr_points):
        """
        Estimate motion between frames using essential matrix decomposition.
        """
        if len(prev_points) < 5 or len(curr_points) < 5:
            # Return identity transform if insufficient points
            return np.eye(4)

        # Convert to float32 for OpenCV
        prev_pts = prev_points.astype(np.float32)
        curr_pts = curr_points.astype(np.float32)

        # Estimate essential matrix
        essential_matrix, mask = cv2.findEssentialMat(
            curr_pts, prev_pts,
            self.camera_matrix,
            method=cv2.RANSAC,
            prob=0.999,
            threshold=1.0
        )

        if essential_matrix is None or len(essential_matrix) == 0:
            return np.eye(4)

        # Decompose essential matrix to get rotation and translation
        _, rotation, translation, _ = cv2.recoverPose(
            essential_matrix, curr_pts, prev_pts, self.camera_matrix
        )

        # Create transformation matrix
        transform = np.eye(4)
        transform[:3, :3] = rotation
        transform[:3, 3] = translation.flatten()

        return transform

    def publish_odometry(self, timestamp):
        """
        Publish odometry message with current pose estimate.
        """
        odom_msg = Odometry()
        odom_msg.header.stamp = timestamp
        odom_msg.header.frame_id = self.odom_frame
        odom_msg.child_frame_id = self.base_frame

        # Extract position and orientation from transformation matrix
        position = self.current_pose[:3, 3]
        rotation_matrix = self.current_pose[:3, :3]

        # Convert rotation matrix to quaternion
        quaternion = tf_transformations.quaternion_from_matrix(self.current_pose)

        # Set pose
        odom_msg.pose.pose.position.x = float(position[0])
        odom_msg.pose.pose.position.y = float(position[1])
        odom_msg.pose.pose.position.z = float(position[2])
        odom_msg.pose.pose.orientation.x = float(quaternion[0])
        odom_msg.pose.pose.orientation.y = float(quaternion[1])
        odom_msg.pose.pose.orientation.z = float(quaternion[2])
        odom_msg.pose.pose.orientation.w = float(quaternion[3])

        # Set zero velocity (would be estimated in a real implementation)
        odom_msg.twist.twist.linear.x = 0.0
        odom_msg.twist.twist.linear.y = 0.0
        odom_msg.twist.twist.linear.z = 0.0
        odom_msg.twist.twist.angular.x = 0.0
        odom_msg.twist.twist.angular.y = 0.0
        odom_msg.twist.twist.angular.z = 0.0

        self.odom_publisher.publish(odom_msg)

        # Broadcast transform
        t = TransformStamped()
        t.header.stamp = timestamp
        t.header.frame_id = self.odom_frame
        t.child_frame_id = self.base_frame

        t.transform.translation.x = float(position[0])
        t.transform.translation.y = float(position[1])
        t.transform.translation.z = float(position[2])
        t.transform.rotation.x = float(quaternion[0])
        t.transform.rotation.y = float(quaternion[1])
        t.transform.rotation.z = float(quaternion[2])
        t.transform.rotation.w = float(quaternion[3])

        self.tf_broadcaster.sendTransform(t)

    def publish_pose(self, timestamp):
        """
        Publish pose stamped message.
        """
        pose_msg = PoseStamped()
        pose_msg.header.stamp = timestamp
        pose_msg.header.frame_id = self.map_frame

        # Extract position and orientation
        position = self.current_pose[:3, 3]
        quaternion = tf_transformations.quaternion_from_matrix(self.current_pose)

        pose_msg.pose.position.x = float(position[0])
        pose_msg.pose.position.y = float(position[1])
        pose_msg.pose.position.z = float(position[2])
        pose_msg.pose.orientation.x = float(quaternion[0])
        pose_msg.pose.orientation.y = float(quaternion[1])
        pose_msg.pose.orientation.z = float(quaternion[2])
        pose_msg.pose.orientation.w = float(quaternion[3])

        self.pose_publisher.publish(pose_msg)

    def update_map(self, keypoints, frame):
        """
        Update the map with new key points (simplified implementation).
        """
        # In a real implementation, this would involve triangulation and map optimization
        # For this example, we'll just store some key points as landmarks
        if self.frame_count % 10 == 0:  # Store landmarks every 10 frames
            for i, kp in enumerate(keypoints):
                if i < 5:  # Store first 5 keypoints as landmarks
                    # Convert to 3D (simplified - assume known depth)
                    landmark_3d = np.array([kp.pt[0], kp.pt[1], 1.0])  # Simplified depth
                    self.map_points.append(landmark_3d)

        # Publish map visualization
        self.publish_map()

    def publish_map(self):
        """
        Publish map visualization as markers.
        """
        marker_array = MarkerArray()

        for i, point in enumerate(self.map_points):
            marker = Marker()
            marker.header.frame_id = self.map_frame
            marker.header.stamp = self.get_clock().now().to_msg()
            marker.ns = "vslam_map"
            marker.id = i
            marker.type = Marker.SPHERE
            marker.action = Marker.ADD

            marker.pose.position.x = float(point[0])
            marker.pose.position.y = float(point[1])
            marker.pose.position.z = float(point[2])
            marker.pose.orientation.w = 1.0

            marker.scale.x = 0.05
            marker.scale.y = 0.05
            marker.scale.z = 0.05

            marker.color.r = 1.0
            marker.color.g = 0.0
            marker.color.b = 0.0
            marker.color.a = 1.0

            marker_array.markers.append(marker)

        self.map_publisher.publish(marker_array)

    def get_current_pose(self):
        """
        Get the current estimated pose as a transformation matrix.
        """
        return self.current_pose.copy()


def main(args=None):
    rclpy.init(args=args)

    vslam_node = VSLAMNode()

    try:
        rclpy.spin(vslam_node)
    except KeyboardInterrupt:
        vslam_node.get_logger().info('Shutting down VSLAM Pipeline...')
    finally:
        vslam_node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
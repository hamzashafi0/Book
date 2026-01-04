#!/usr/bin/env python3

"""
Joint Controller for Humanoid Robot

This module implements a joint control interface for the humanoid robot,
allowing for position, velocity, and effort control of the robot's joints.
"""

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
from control_msgs.msg import JointTrajectoryControllerState
from builtin_interfaces.msg import Duration
import numpy as np
import time
from collections import deque


class JointController(Node):
    """
    Joint controller node that handles communication with the robot's joint controllers.
    """
    def __init__(self):
        super().__init__('joint_controller')

        # Parameters
        self.declare_parameter('joint_names', [
            'left_shoulder', 'left_elbow', 'right_shoulder', 'right_elbow',
            'left_hip', 'left_knee', 'right_hip', 'right_knee'
        ])
        self.joint_names = self.get_parameter('joint_names').value

        # Current joint states
        self.current_joint_states = JointState()
        self.current_joint_states.name = self.joint_names
        self.current_joint_states.position = [0.0] * len(self.joint_names)
        self.current_joint_states.velocity = [0.0] * len(self.joint_names)
        self.current_joint_states.effort = [0.0] * len(self.joint_names)

        # Publishers
        self.joint_command_publisher = self.create_publisher(
            JointTrajectory, 'joint_trajectory', 10)

        self.joint_state_publisher = self.create_publisher(
            JointState, 'joint_states', 10)

        # Subscribers
        self.joint_state_subscriber = self.create_subscription(
            JointState,
            'joint_states',
            self.joint_state_callback,
            10
        )

        # Timer for publishing joint states
        self.joint_state_timer = self.create_timer(0.05, self.publish_joint_states)  # 20 Hz

        # Trajectory storage
        self.trajectory_queue = deque()
        self.current_trajectory_point = None

        self.get_logger().info(f'Joint Controller initialized with joints: {self.joint_names}')

    def joint_state_callback(self, msg):
        """
        Callback for receiving joint state updates from the robot/simulation.
        """
        self.current_joint_states = msg
        # Update joint names if they're different
        if self.current_joint_states.name != self.joint_names:
            self.joint_names = self.current_joint_states.name

    def publish_joint_states(self):
        """
        Publish current joint states to the system.
        """
        self.current_joint_states.header.stamp = self.get_clock().now().to_msg()
        self.current_joint_states.header.frame_id = 'base_link'
        self.joint_state_publisher.publish(self.current_joint_states)

    def move_to_position(self, joint_positions, duration=2.0):
        """
        Move joints to specified positions over a given duration.

        Args:
            joint_positions: Dictionary mapping joint names to target positions
            duration: Time in seconds to reach the target positions
        """
        if not all(name in self.joint_names for name in joint_positions.keys()):
            self.get_logger().error('Some joint names not found in robot description')
            return False

        # Create trajectory message
        traj_msg = JointTrajectory()
        traj_msg.joint_names = list(joint_positions.keys())

        # Create trajectory point
        point = JointTrajectoryPoint()
        point.positions = list(joint_positions.values())
        point.velocities = [0.0] * len(point.positions)  # Zero velocity at target
        point.accelerations = [0.0] * len(point.positions)  # Zero acceleration at target
        point.time_from_start = Duration(sec=int(duration), nanosec=int((duration % 1) * 1e9))

        traj_msg.points = [point]
        traj_msg.header.stamp = self.get_clock().now().to_msg()

        # Publish trajectory
        self.joint_command_publisher.publish(traj_msg)
        self.get_logger().info(f'Moving joints to positions: {joint_positions}')
        return True

    def move_to_home_position(self):
        """
        Move all joints to home position (0.0 for all joints).
        """
        home_positions = {name: 0.0 for name in self.joint_names}
        return self.move_to_position(home_positions)

    def execute_trajectory(self, trajectory_points):
        """
        Execute a sequence of trajectory points.

        Args:
            trajectory_points: List of dictionaries with joint positions and time
                              Format: [{'positions': {joint_name: position, ...}, 'time': duration}, ...]
        """
        if not trajectory_points:
            self.get_logger().warn('Empty trajectory provided')
            return False

        # Create trajectory message
        traj_msg = JointTrajectory()
        traj_msg.joint_names = self.joint_names  # Use all joint names

        time_from_start = Duration(sec=0, nanosec=0)
        total_duration = 0.0

        for point_data in trajectory_points:
            point = JointTrajectoryPoint()

            # Set positions for all joints (interpolating missing ones to current)
            positions = []
            for joint_name in self.joint_names:
                if joint_name in point_data['positions']:
                    positions.append(point_data['positions'][joint_name])
                else:
                    # Keep current position for unspecified joints
                    current_idx = self.current_joint_states.name.index(joint_name)
                    positions.append(self.current_joint_states.position[current_idx])

            point.positions = positions
            point.velocities = [0.0] * len(positions)  # Zero velocity at each point
            point.accelerations = [0.0] * len(positions)  # Zero acceleration at each point

            # Update time from start
            total_duration += point_data.get('time', 1.0)
            point.time_from_start = Duration(
                sec=int(total_duration),
                nanosec=int((total_duration % 1) * 1e9)
            )

            traj_msg.points.append(point)

        traj_msg.header.stamp = self.get_clock().now().to_msg()

        # Publish trajectory
        self.joint_command_publisher.publish(traj_msg)
        self.get_logger().info(f'Executing trajectory with {len(trajectory_points)} points')
        return True

    def execute_wave_motion(self):
        """
        Execute a simple wave motion with the arms for demonstration.
        """
        # Define a simple wave motion trajectory
        trajectory_points = []

        # Move left arm up
        trajectory_points.append({
            'positions': {'left_shoulder': 0.5, 'left_elbow': 0.5},
            'time': 1.0
        })

        # Move right arm up
        trajectory_points.append({
            'positions': {'right_shoulder': 0.5, 'right_elbow': 0.5},
            'time': 1.0
        })

        # Move left arm down
        trajectory_points.append({
            'positions': {'left_shoulder': 0.0, 'left_elbow': 0.0},
            'time': 1.0
        })

        # Move right arm down
        trajectory_points.append({
            'positions': {'right_shoulder': 0.0, 'right_elbow': 0.0},
            'time': 1.0
        })

        return self.execute_trajectory(trajectory_points)

    def get_current_joint_positions(self):
        """
        Get current positions of all joints.

        Returns:
            Dictionary mapping joint names to current positions
        """
        positions = {}
        for i, name in enumerate(self.current_joint_states.name):
            if i < len(self.current_joint_states.position):
                positions[name] = self.current_joint_states.position[i]
        return positions

    def set_joint_effort(self, joint_efforts):
        """
        Set effort (torque) for specified joints.

        Args:
            joint_efforts: Dictionary mapping joint names to target efforts
        """
        # This would typically interface with a low-level controller
        # For simulation, we'll log the command
        self.get_logger().info(f'Setting joint efforts: {joint_efforts}')
        # In a real implementation, this would publish to an effort controller


def main(args=None):
    rclpy.init(args=args)

    joint_controller = JointController()

    # Example usage: Move to home position after a short delay
    def delayed_home_move():
        time.sleep(2)  # Wait for system to initialize
        joint_controller.move_to_home_position()

    # Start delayed home move in a separate thread
    import threading
    move_thread = threading.Thread(target=delayed_home_move)
    move_thread.start()

    try:
        rclpy.spin(joint_controller)
    except KeyboardInterrupt:
        joint_controller.get_logger().info('Shutting down Joint Controller...')
    finally:
        joint_controller.destroy_node()
        rclpy.shutdown()
        move_thread.join()  # Wait for thread to complete


if __name__ == '__main__':
    main()
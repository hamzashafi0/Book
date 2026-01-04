import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from sensor_msgs.msg import Image, LaserScan
from geometry_msgs.msg import Twist
import torch
import numpy as np
from transformers import pipeline


class AIBridgeNode(Node):
    """
    Python agent → ROS 2 bridge example
    This node demonstrates how AI models can be integrated with ROS 2
    """
    def __init__(self):
        super().__init__('ai_bridge')

        # Publishers
        self.cmd_vel_publisher = self.create_publisher(Twist, 'cmd_vel', 10)
        self.ai_output_publisher = self.create_publisher(String, 'ai_output', 10)

        # Subscribers
        self.image_subscriber = self.create_subscription(
            Image,
            'camera/image_raw',
            self.image_callback,
            10
        )

        self.laser_subscriber = self.create_subscription(
            LaserScan,
            'scan',
            self.laser_callback,
            10
        )

        # Initialize AI components
        self.setup_ai_components()

        # Timer for AI processing
        self.timer = self.create_timer(0.1, self.ai_processing_callback)

        self.latest_image = None
        self.latest_laser = None
        self.ai_enabled = True

    def setup_ai_components(self):
        """Initialize AI models and components"""
        self.get_logger().info('Setting up AI components...')

        # Initialize a simple text generation pipeline (as an example)
        try:
            self.text_generator = pipeline("text-generation", model="gpt2")
        except Exception as e:
            self.get_logger().warn(f'Could not initialize text generator: {e}')
            self.text_generator = None

    def image_callback(self, msg):
        """Process incoming image data"""
        # Store the latest image for AI processing
        self.latest_image = msg
        self.get_logger().debug('Received image data')

    def laser_callback(self, msg):
        """Process incoming laser scan data"""
        # Store the latest laser data for AI processing
        self.latest_laser = msg
        self.get_logger().debug('Received laser scan data')

    def ai_processing_callback(self):
        """Main AI processing loop"""
        if not self.ai_enabled:
            return

        # Example: Process sensor data with AI
        ai_command = self.process_sensors_with_ai()

        if ai_command:
            # Publish AI-generated command
            cmd_msg = Twist()
            # Simple example: interpret command and set velocities
            if 'forward' in ai_command.lower():
                cmd_msg.linear.x = 0.5
            elif 'stop' in ai_command.lower():
                cmd_msg.linear.x = 0.0
            elif 'turn' in ai_command.lower():
                cmd_msg.angular.z = 0.5
            else:
                cmd_msg.linear.x = 0.1  # Default slow forward

            self.cmd_vel_publisher.publish(cmd_msg)

            # Publish AI output for monitoring
            output_msg = String()
            output_msg.data = f'AI Command: {ai_command}'
            self.ai_output_publisher.publish(output_msg)
            self.get_logger().info(f'AI Output: {ai_command}')

    def process_sensors_with_ai(self):
        """Process sensor data using AI models"""
        # This is a simplified example
        # In a real implementation, this would run actual AI models

        if self.latest_laser:
            # Example: Check if there's an obstacle ahead
            ranges = self.latest_laser.ranges
            min_distance = min(ranges) if ranges else float('inf')

            if min_distance < 1.0:  # Obstacle within 1 meter
                return "Turn left to avoid obstacle"
            else:
                return "Move forward"

        return "Wait for sensor data"


def main(args=None):
    rclpy.init(args=args)
    ai_bridge = AIBridgeNode()

    try:
        rclpy.spin(ai_bridge)
    except KeyboardInterrupt:
        ai_bridge.get_logger().info('Interrupted, shutting down...')
    finally:
        ai_bridge.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
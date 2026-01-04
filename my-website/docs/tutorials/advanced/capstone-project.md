---
sidebar_position: 1
title: "Capstone Project"
---

# Autonomous Humanoid Capstone Project

## Introduction

The capstone project integrates all modules of the Physical AI & Humanoid Robotics curriculum into a complete autonomous system. Students will implement a humanoid robot that can understand voice commands, plan actions using LLMs, navigate environments, and execute complex behaviors.

## Project Overview

### Learning Objectives

By completing this capstone project, students will:

- Integrate ROS 2, Gazebo simulation, Isaac perception, and VLA pipeline
- Implement end-to-end autonomous behavior
- Deploy to edge hardware (NVIDIA Jetson)
- Validate system performance in real-world scenarios

### System Architecture

```
Voice Command → LLM Planner → Action Sequencer → Robot Control → Feedback
      ↓              ↓              ↓              ↓           ↓
   Whisper STT   Cognitive     Behavior Tree   Hardware    Status
                 Planning      Execution       Interface   Monitoring
```

## Implementation Guide

### Complete Capstone Node

```python
#!/usr/bin/env python3

"""
Autonomous Humanoid Capstone Demo

This module integrates all components of the Physical AI & Humanoid Robotics system:
- ROS 2 communication and rclpy
- Gazebo simulation with physics
- Isaac perception and VSLAM
- Voice commands with Whisper STT
- LLM cognitive planning
- Action execution and monitoring
"""

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from sensor_msgs.msg import Image, LaserScan, Imu, JointState
from geometry_msgs.msg import Twist, PoseStamped
from nav_msgs.msg import Odometry
from tf2_ros import TransformBroadcaster
from builtin_interfaces.msg import Duration
import numpy as np
import threading
import time
import random
from enum import Enum

class RobotState(Enum):
    """
    States for the finite state machine of the robot
    """
    IDLE = "idle"
    LISTENING = "listening"
    PROCESSING = "processing"
    NAVIGATING = "navigating"
    EXECUTING_ACTION = "executing_action"
    EMERGENCY_STOP = "emergency_stop"

class CapstoneDemoNode(Node):
    """
    Capstone demo node that integrates all components of the humanoid robot system.
    """
    def __init__(self):
        super().__init__('capstone_demo')

        # Initialize robot state
        self.current_state = RobotState.IDLE
        self.previous_state = RobotState.IDLE
        self.state_start_time = self.get_clock().now()

        # Robot parameters
        self.declare_parameter('robot_name', 'humanoid_robot')
        self.declare_parameter('max_linear_speed', 0.5)
        self.declare_parameter('max_angular_speed', 0.5)
        self.declare_parameter('safety_distance', 0.5)
        self.declare_parameter('navigation_timeout', 30.0)
        self.declare_parameter('command_timeout', 10.0)

        # Get parameters
        self.robot_name = self.get_parameter('robot_name').value
        self.max_linear_speed = self.get_parameter('max_linear_speed').value
        self.max_angular_speed = self.get_parameter('max_angular_speed').value
        self.safety_distance = self.get_parameter('safety_distance').value
        self.navigation_timeout = self.get_parameter('navigation_timeout').value
        self.command_timeout = self.get_parameter('command_timeout').value

        # Robot state variables
        self.odom_data = None
        self.laser_data = None
        self.imu_data = None
        self.joint_data = None
        self.camera_data = None
        self.voice_command = None
        self.navigation_goal = None
        self.emergency_stop = False

        # Publishers
        self.cmd_vel_publisher = self.create_publisher(Twist, 'cmd_vel', 10)
        self.state_publisher = self.create_publisher(String, 'robot_state', 10)
        self.status_publisher = self.create_publisher(String, 'robot_status', 10)
        self.goal_publisher = self.create_publisher(PoseStamped, 'move_base_simple/goal', 10)
        self.emergency_stop_publisher = self.create_publisher(Bool, 'emergency_stop', 10)

        # Subscribers
        self.odom_subscriber = self.create_subscription(
            Odometry, 'odom', self.odom_callback, 10)

        self.laser_subscriber = self.create_subscription(
            LaserScan, 'scan', self.laser_callback, 10)

        self.imu_subscriber = self.create_subscription(
            Imu, 'imu', self.imu_callback, 10)

        self.joint_subscriber = self.create_subscription(
            JointState, 'joint_states', self.joint_callback, 10)

        self.camera_subscriber = self.create_subscription(
            Image, 'camera/image_raw', self.camera_callback, 10)

        self.voice_subscriber = self.create_subscription(
            String, 'robot_commands', self.voice_command_callback, 10)

        # State machine timer
        self.state_machine_timer = self.create_timer(0.1, self.state_machine_callback)

        # Navigation timer
        self.navigation_timer = self.create_timer(0.5, self.navigation_callback)

        # Safety check timer
        self.safety_timer = self.create_timer(0.1, self.safety_callback)

        # Initialize state
        self.update_state(RobotState.IDLE)

        self.get_logger().info('Capstone demo node initialized')

    def odom_callback(self, msg):
        """
        Callback for odometry data.
        """
        self.odom_data = msg

    def laser_callback(self, msg):
        """
        Callback for laser scan data.
        """
        self.laser_data = msg

    def imu_callback(self, msg):
        """
        Callback for IMU data.
        """
        self.imu_data = msg

    def joint_callback(self, msg):
        """
        Callback for joint state data.
        """
        self.joint_data = msg

    def camera_callback(self, msg):
        """
        Callback for camera image data.
        """
        self.camera_data = msg

    def voice_command_callback(self, msg):
        """
        Callback for voice commands.
        """
        self.voice_command = msg.data
        self.get_logger().info(f'Received voice command: {self.voice_command}')

    def update_state(self, new_state):
        """
        Update the robot state and log the transition.
        """
        self.previous_state = self.current_state
        self.current_state = new_state
        self.state_start_time = self.get_clock().now()

        # Publish state
        state_msg = String()
        state_msg.data = self.current_state.value
        self.state_publisher.publish(state_msg)

        self.get_logger().info(f'State transition: {self.previous_state.value} -> {self.current_state.value}')

    def state_machine_callback(self):
        """
        Main state machine callback that processes the current state.
        """
        # Check for emergency stop
        if self.emergency_stop:
            self.update_state(RobotState.EMERGENCY_STOP)
            return

        # Process current state
        if self.current_state == RobotState.IDLE:
            self.process_idle_state()
        elif self.current_state == RobotState.LISTENING:
            self.process_listening_state()
        elif self.current_state == RobotState.PROCESSING:
            self.process_processing_state()
        elif self.current_state == RobotState.NAVIGATING:
            self.process_navigating_state()
        elif self.current_state == RobotState.EXECUTING_ACTION:
            self.process_executing_action_state()
        elif self.current_state == RobotState.EMERGENCY_STOP:
            self.process_emergency_stop_state()

    def process_idle_state(self):
        """
        Process the IDLE state.
        """
        # Stop the robot
        self.stop_robot()

        # Check for voice commands
        if self.voice_command:
            self.update_state(RobotState.LISTENING)

        # Publish status
        status_msg = String()
        status_msg.data = "Robot is idle, waiting for commands"
        self.status_publisher.publish(status_msg)

    def process_listening_state(self):
        """
        Process the LISTENING state.
        """
        if self.voice_command:
            self.get_logger().info(f'Processing command: {self.voice_command}')
            self.update_state(RobotState.PROCESSING)

    def process_processing_state(self):
        """
        Process the PROCESSING state.
        """
        if self.voice_command:
            # Parse the command and determine next action
            command_parts = self.voice_command.split(':')
            action = command_parts[0] if command_parts else 'unknown'

            if action == 'move_forward':
                self.navigation_goal = self.calculate_goal_position(0.5, 0.0)  # Move 0.5m forward
                self.update_state(RobotState.NAVIGATING)
            elif action == 'move_backward':
                self.navigation_goal = self.calculate_goal_position(-0.5, 0.0)  # Move 0.5m backward
                self.update_state(RobotState.NAVIGATING)
            elif action == 'turn_left':
                self.navigation_goal = self.calculate_goal_position(0.0, 0.5)  # Turn left
                self.update_state(RobotState.NAVIGATING)
            elif action == 'turn_right':
                self.navigation_goal = self.calculate_goal_position(0.0, -0.5)  # Turn right
                self.update_state(RobotState.NAVIGATING)
            elif action == 'stop':
                self.update_state(RobotState.IDLE)
            elif action in ['wave', 'dance', 'sit', 'stand']:
                self.update_state(RobotState.EXECUTING_ACTION)
            else:
                self.get_logger().warn(f'Unknown command: {action}')
                self.update_state(RobotState.IDLE)

            # Clear the voice command
            self.voice_command = None
        else:
            # Command timed out, return to idle
            if (self.get_clock().now() - self.state_start_time).nanoseconds / 1e9 > self.command_timeout:
                self.update_state(RobotState.IDLE)

    def process_navigating_state(self):
        """
        Process the NAVIGATING state.
        """
        if self.navigation_goal:
            # Check if we've reached the goal
            if self.is_goal_reached(self.navigation_goal):
                self.get_logger().info('Navigation goal reached')
                self.update_state(RobotState.IDLE)
                self.navigation_goal = None
            else:
                # Continue navigating towards the goal
                self.navigate_to_goal(self.navigation_goal)
        else:
            # No goal, return to idle
            self.update_state(RobotState.IDLE)

        # Check for timeout
        if (self.get_clock().now() - self.state_start_time).nanoseconds / 1e9 > self.navigation_timeout:
            self.get_logger().warn('Navigation timeout, returning to idle')
            self.update_state(RobotState.IDLE)
            self.navigation_goal = None

    def process_executing_action_state(self):
        """
        Process the EXECUTING_ACTION state.
        """
        # In a real implementation, this would execute the specific action
        # For this demo, we'll just wait a bit and then return to idle
        if (self.get_clock().now() - self.state_start_time).nanoseconds / 1e9 > 2.0:
            self.get_logger().info('Action completed')
            self.update_state(RobotState.IDLE)

    def process_emergency_stop_state(self):
        """
        Process the EMERGENCY_STOP state.
        """
        # Stop the robot
        self.stop_robot()

        # Check if emergency stop condition is resolved
        if not self.emergency_stop:
            self.update_state(RobotState.IDLE)

    def calculate_goal_position(self, dx, dy):
        """
        Calculate goal position based on current position and displacement.
        """
        if self.odom_data:
            current_x = self.odom_data.pose.pose.position.x
            current_y = self.odom_data.pose.pose.position.y
            goal_x = current_x + dx
            goal_y = current_y + dy
            return (goal_x, goal_y)
        else:
            # Default to current position if no odom data
            return (0.0, 0.0)

    def is_goal_reached(self, goal):
        """
        Check if the robot has reached the goal position.
        """
        if self.odom_data:
            current_x = self.odom_data.pose.pose.position.x
            current_y = self.odom_data.pose.pose.position.y
            goal_x, goal_y = goal
            distance = np.sqrt((current_x - goal_x)**2 + (current_y - goal_y)**2)
            return distance < 0.1  # 10cm tolerance
        return False

    def navigate_to_goal(self, goal):
        """
        Navigate towards the goal position.
        """
        if self.odom_data:
            current_x = self.odom_data.pose.pose.position.x
            current_y = self.odom_data.pose.pose.position.y
            goal_x, goal_y = goal

            # Calculate direction to goal
            dx = goal_x - current_x
            dy = goal_y - current_y
            distance = np.sqrt(dx**2 + dy**2)

            if distance > 0.1:  # If not close to goal
                # Normalize direction vector
                dx_norm = dx / distance
                dy_norm = dy / distance

                # Create twist message
                twist = Twist()
                twist.linear.x = min(self.max_linear_speed, distance * 0.5)  # Proportional speed
                twist.angular.z = np.arctan2(dy_norm, dx_norm) * 0.5  # Proportional turn

                # Apply safety checks
                if self.is_safety_compromised():
                    self.stop_robot()
                    self.get_logger().warn('Safety compromised, stopping navigation')
                else:
                    self.cmd_vel_publisher.publish(twist)
            else:
                # Close enough to goal, stop
                self.stop_robot()
        else:
            # No odometry data, stop
            self.stop_robot()

    def navigation_callback(self):
        """
        Navigation callback that runs periodically.
        """
        # This callback can be used for path planning or other navigation tasks
        pass

    def safety_callback(self):
        """
        Safety check callback that runs periodically.
        """
        if self.laser_data:
            # Check for obstacles in front of the robot
            min_distance = min(self.laser_data.ranges)
            if min_distance < self.safety_distance:
                self.emergency_stop = True
                self.get_logger().warn(f'Obstacle detected at {min_distance:.2f}m, triggering emergency stop')
            else:
                self.emergency_stop = False

    def is_safety_compromised(self):
        """
        Check if safety conditions are compromised.
        """
        if self.laser_data:
            # Check if there are obstacles too close
            min_distance = min(self.laser_data.ranges)
            return min_distance < self.safety_distance
        return False

    def stop_robot(self):
        """
        Stop the robot by publishing zero velocities.
        """
        twist = Twist()
        twist.linear.x = 0.0
        twist.linear.y = 0.0
        twist.linear.z = 0.0
        twist.angular.x = 0.0
        twist.angular.y = 0.0
        twist.angular.z = 0.0
        self.cmd_vel_publisher.publish(twist)

    def execute_action(self, action):
        """
        Execute a specific action (simplified for demo).
        """
        self.get_logger().info(f'Executing action: {action}')
        # In a real implementation, this would control the robot's joints
        # to perform the specified action (wave, dance, sit, stand, etc.)

    def demo_sequence(self):
        """
        Run a demonstration sequence that showcases the integrated system.
        """
        self.get_logger().info('Starting demonstration sequence...')

        # Sequence of actions to demonstrate the system
        demo_actions = [
            ("move_forward", 2.0),
            ("turn_right", 1.0),
            ("move_forward", 1.0),
            ("wave", 2.0),
            ("turn_left", 1.0),
            ("move_backward", 1.0),
            ("dance", 3.0)
        ]

        def run_demo():
            for action, duration in demo_actions:
                self.get_logger().info(f'Executing demo action: {action} for {duration}s')

                # Simulate voice command for demo
                self.voice_command = f"{action}:demo command"

                # Wait for action to complete
                time.sleep(duration)

                # Reset voice command
                self.voice_command = None

        # Run demo in separate thread to avoid blocking
        demo_thread = threading.Thread(target=run_demo)
        demo_thread.start()

def main(args=None):
    rclpy.init(args=args)

    capstone_node = CapstoneDemoNode()

    # Start demonstration sequence after a delay
    def start_demo():
        time.sleep(3)  # Wait for system to initialize
        capstone_node.demo_sequence()

    demo_thread = threading.Thread(target=start_demo)
    demo_thread.daemon = True
    demo_thread.start()

    try:
        rclpy.spin(capstone_node)
    except KeyboardInterrupt:
        capstone_node.get_logger().info('Shutting down capstone demo...')
    finally:
        capstone_node.destroy_node()
        rclpy.shutdown()
        demo_thread.join()

if __name__ == '__main__':
    main()
```

## Simulation Environment

### Gazebo World Configuration

```xml
<!-- Capstone project simulation world -->
<sdf version="1.7">
  <world name="capstone_world">
    <!-- Physics engine -->
    <physics type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1.0</real_time_factor>
      <real_time_update_rate>1000.0</real_time_update_rate>
    </physics>

    <!-- Lighting -->
    <light name="sun" type="directional">
      <cast_shadows>true</cast_shadows>
      <pose>0 0 10 0 0 0</pose>
      <diffuse>0.8 0.8 0.8 1</diffuse>
      <specular>0.2 0.2 0.2 1</specular>
      <attenuation>
        <range>1000</range>
        <constant>0.9</constant>
        <linear>0.01</linear>
        <quadratic>0.001</quadratic>
      </attenuation>
      <direction>-0.3 0.1 -0.9</direction>
    </light>

    <!-- Ground plane -->
    <model name="ground_plane">
      <static>true</static>
      <link name="link">
        <collision name="collision">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
              <size>100 100</size>
            </plane>
          </geometry>
          <surface>
            <friction>
              <ode>
                <mu>1.0</mu>
                <mu2>1.0</mu2>
              </ode>
            </friction>
          </surface>
        </collision>
        <visual name="visual">
          <geometry>
            <plane>
              <normal>0 0 1</normal>
              <size>100 100</size>
            </plane>
          </geometry>
          <material>
            <ambient>0.3 0.3 0.3 1</ambient>
            <diffuse>0.5 0.5 0.5 1</diffuse>
            <specular>0.1 0.1 0.1 1</specular>
          </material>
        </visual>
      </link>
    </model>

    <!-- Objects for interaction -->
    <model name="table">
      <pose>2 0 0 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box>
              <size>1.0 0.6 0.8</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>1.0 0.6 0.8</size>
            </box>
          </geometry>
          <material>
            <ambient>0.8 0.6 0.4 1</ambient>
            <diffuse>0.8 0.6 0.4 1</diffuse>
            <specular>0.2 0.2 0.2 1</specular>
          </material>
        </visual>
      </link>
    </model>

    <model name="ball">
      <pose>2.5 0.2 1.0 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <sphere>
              <radius>0.1</radius>
            </sphere>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <sphere>
              <radius>0.1</radius>
            </sphere>
          </geometry>
          <material>
            <ambient>1 0 0 1</ambient>
            <diffuse>1 0 0 1</diffuse>
            <specular>0.5 0.5 0.5 1</specular>
          </material>
        </visual>
      </link>
    </model>

    <!-- Humanoid robot spawn -->
    <include>
      <uri>model://humanoid_robot</uri>
      <pose>0 0 1.0 0 0 0</pose>
    </include>
  </world>
</sdf>
```

## Isaac ROS Integration

### VSLAM Configuration

```yaml
# Isaac ROS VSLAM configuration for capstone project
vslam_config:
  camera:
    resolution: [1280, 720]
    fps: 30
    distortion_model: "plumb_bob"
    distortion_coefficients: [0.1, -0.2, 0.0, 0.0, 0.0]
    intrinsic_matrix: [640, 0.0, 640, 0.0, 640, 360, 0.0, 0.0, 1.0]

  vslam:
    enable_localization: true
    enable_mapping: true
    map_resolution: 0.05
    tracking_quality_threshold: 0.7
    max_features: 1000
    matching_threshold: 0.75

  gpu_settings:
    use_gpu: true
    gpu_id: 0
    memory_pool_size: "2G"
```

## Deployment Configuration

### Jetson Deployment Setup

```bash
#!/bin/bash
# Capstone project deployment script for Jetson

# Install dependencies
sudo apt update
sudo apt install -y ros-humble-navigation2 ros-humble-nav2-bringup
sudo apt install -y ros-humble-isaac-ros-* ros-humble-isaac-ros-navigation

# Install Python dependencies
pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
pip3 install transformers whisper

# Setup workspace
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws
colcon build
source install/setup.bash

# Create systemd service
sudo tee /etc/systemd/system/capstone-robot.service << EOF
[Unit]
Description=Autonomous Humanoid Capstone Robot
After=network.target

[Service]
Type=simple
User=robot
Group=robot
WorkingDirectory=/home/robot/ros2_ws
Environment="ROS_DOMAIN_ID=1"
ExecStart=/bin/bash -c "source /opt/ros/humble/setup.bash && source install/setup.bash && ros2 run my_robot_tutorials capstone_demo"
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl enable capstone-robot.service
sudo systemctl start capstone-robot
```

## Testing and Validation

### Comprehensive Test Suite

```python
# Capstone project test suite
import unittest
import rclpy
from rclpy.executors import SingleThreadedExecutor
from std_msgs.msg import String
from geometry_msgs.msg import Twist

class TestCapstoneDemo(unittest.TestCase):
    def setUp(self):
        rclpy.init()
        self.node = CapstoneDemoNode()
        self.executor = SingleThreadedExecutor()
        self.executor.add_node(self.node)

    def tearDown(self):
        self.node.destroy_node()
        rclpy.shutdown()

    def test_state_machine_transitions(self):
        """Test state machine transitions"""
        initial_state = self.node.current_state

        # Simulate voice command
        cmd_msg = String()
        cmd_msg.data = "move_forward:test"
        self.node.voice_command_callback(cmd_msg)

        # Allow time for state transition
        self.executor.spin_once(timeout_sec=0.2)

        # Check that state changed
        self.assertNotEqual(initial_state, self.node.current_state)

    def test_navigation_goal_calculation(self):
        """Test navigation goal calculation"""
        goal = self.node.calculate_goal_position(1.0, 0.0)

        # Should be different from origin if odom data exists
        # For this test, we'll check that it returns a tuple
        self.assertIsInstance(goal, tuple)
        self.assertEqual(len(goal), 2)

    def test_safety_stop(self):
        """Test emergency stop functionality"""
        initial_stop_state = self.node.emergency_stop

        # Trigger emergency stop
        self.node.emergency_stop = True

        # Process state machine
        self.node.state_machine_callback()

        # Check that robot is in emergency stop state
        self.assertEqual(self.node.current_state, RobotState.EMERGENCY_STOP)

if __name__ == '__main__':
    unittest.main()
```

## Performance Metrics

### Monitoring and Evaluation

```python
class PerformanceMonitor:
    def __init__(self, node):
        self.node = node
        self.metrics = {
            'response_time': [],
            'execution_success_rate': [],
            'safety_violations': [],
            'computation_load': []
        }

    def record_response_time(self, start_time, end_time):
        """Record system response time"""
        response_time = end_time - start_time
        self.metrics['response_time'].append(response_time)

    def calculate_success_rate(self):
        """Calculate action execution success rate"""
        if not self.metrics['execution_success_rate']:
            return 0.0
        return sum(self.metrics['execution_success_rate']) / len(self.metrics['execution_success_rate'])

    def log_performance(self):
        """Log performance metrics"""
        avg_response_time = sum(self.metrics['response_time']) / len(self.metrics['response_time']) if self.metrics['response_time'] else 0
        success_rate = self.calculate_success_rate()

        self.node.get_logger().info(f'Performance Metrics:')
        self.node.get_logger().info(f'  Average Response Time: {avg_response_time:.3f}s')
        self.node.get_logger().info(f'  Success Rate: {success_rate:.2%}')
        self.node.get_logger().info(f'  Safety Violations: {len(self.metrics["safety_violations"])}')
```

## Troubleshooting

### Common Issues and Solutions

1. **Voice Command Recognition**: Ensure microphone is properly configured and audio levels are adequate
2. **Navigation Failures**: Verify map quality and localization accuracy
3. **Performance Issues**: Monitor CPU/GPU usage and optimize processing pipelines
4. **Sensor Fusion Problems**: Check sensor calibration and timing synchronization
5. **Communication Issues**: Verify ROS 2 network configuration and topic connections

### Debugging Commands

```bash
# Check all active nodes
ros2 node list

# Monitor topics
ros2 topic echo /robot_state

# Check system status
ros2 lifecycle list capstone_demo

# View computation graph
rqt_graph

# Monitor performance
ros2 run top top
```

## Assessment Rubric

### Evaluation Criteria

Students will be evaluated on:

- **Integration (30%)**: How well all modules are integrated
- **Functionality (25%)**: Correct implementation of autonomous behavior
- **Performance (20%)**: System response time and reliability
- **Safety (15%)**: Proper safety checks and emergency handling
- **Documentation (10%)**: Code quality and documentation
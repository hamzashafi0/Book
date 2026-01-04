# Gazebo Setup

## Introduction

Gazebo is a powerful 3D simulation environment for robotics. It provides high-fidelity physics simulation, realistic rendering, and sensor simulation capabilities that are essential for developing and testing robotic systems before deploying them on real hardware.

This module covers setting up Gazebo for humanoid robot simulation with physics and sensor simulation.

## Installing Gazebo

### System Requirements
- Ubuntu 22.04 LTS (recommended)
- NVIDIA GPU with updated drivers (for optimal rendering)
- 8GB+ RAM (16GB+ recommended)
- Multi-core processor

### Installation
For ROS 2 Humble, install Gazebo Garden:

```bash
# Add Gazebo repository
sudo apt install wget
wget https://packages.osrfoundation.org/gazebo.gpg -O /tmp/gazebo.gpg
sudo cp /tmp/gazebo.gpg /usr/share/keyrings/
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/gazebo.gpg] http://packages.osrfoundation.org/gazebo/ubuntu-stable `lsb_release -cs` main" | sudo tee /etc/apt/sources.list.d/gazebo.list > /dev/null

# Refresh sources and install Gazebo Garden
sudo apt update
sudo apt install gz-garden
```

### ROS 2 Gazebo Integration
Install the ROS 2 Gazebo packages:

```bash
sudo apt install ros-humble-gazebo-ros-pkgs ros-humble-gazebo-ros2-control ros-humble-ros2-control ros-humble-ros2-controllers
```

## Basic Gazebo Concepts

### Worlds
A world file defines the environment for your simulation, including:
- Lighting and atmospheric conditions
- Models and their initial positions
- Physics engine settings
- Plugins for additional functionality

### Models
Models represent objects in the simulation, including:
- Robots (with URDF descriptions)
- Static objects (tables, walls, etc.)
- Dynamic objects (movable items)

### Physics Engine
Gazebo uses ODE (Open Dynamics Engine) by default, but also supports:
- Bullet
- DART
- Simbody

## Launching Gazebo

### Command Line
Launch Gazebo with a specific world:

```bash
gz sim -r my_world.sdf
```

### With ROS 2 Integration
Use ROS 2 launch files to start Gazebo with your robot:

```python
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare

def generate_launch_description():
    # Launch Gazebo
    gazebo = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                FindPackageShare('gazebo_ros'),
                'launch',
                'gazebo.launch.py'
            ])
        ]),
        launch_arguments={
            'world': PathJoinSubstitution([
                FindPackageShare('my_robot_description'),
                'worlds',
                'my_world.sdf'
            ])
        }.items()
    )

    return LaunchDescription([
        gazebo,
    ])
```

## Integrating Your Robot

### Robot Spawn
To spawn your robot in Gazebo, you need:

1. **URDF/XACRO file**: Describes your robot
2. **Gazebo plugins**: For physics and ROS 2 integration
3. **Launch file**: To spawn the robot in simulation

### Example Launch File
```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import Command, LaunchConfiguration
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare
from launch.substitutions import PathJoinSubstitution

def generate_launch_description():
    # Declare arguments
    declared_arguments = []
    declared_arguments.append(
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='true',
            description='Use simulation time instead of real time'))

    # Get URDF via xacro
    robot_description_content = Command(
        [
            PathJoinSubstitution([FindPackageShare('my_robot_description'), 'urdf', 'robot.urdf.xacro']),
            ' use_sim:=true',
        ]
    )
    robot_description = {'robot_description': robot_description_content}

    # Robot State Publisher
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        output='both',
        parameters=[robot_description])

    # Spawn Entity
    spawn_entity = Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        arguments=['-topic', 'robot_description',
                   '-entity', 'my_robot'],
        output='screen')

    return LaunchDescription(
        declared_arguments + [
            robot_state_publisher_node,
            spawn_entity,
        ]
    )
```

## Physics Configuration

### Basic Physics Settings
```xml
<physics type="ode">
  <max_step_size>0.001</max_step_size>
  <real_time_factor>1.0</real_time_factor>
  <real_time_update_rate>1000.0</real_time_update_rate>
  <gravity>0 0 -9.8</gravity>
</physics>
```

### Contact Materials
Define how different materials interact:

```xml
<material name="rubber">
  <poe>
    <mu1>1.0</mu1>
    <mu2>1.0</mu2>
    <kp>1e+13</kp>
    <kd>1.0</kd>
  </poe>
</material>
```

## Sensor Simulation

Gazebo can simulate various sensors:

### Camera
```xml
<gazebo reference="camera_link">
  <sensor name="camera" type="camera">
    <camera>
      <horizontal_fov>1.047</horizontal_fov>
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>100</far>
      </clip>
    </camera>
    <always_on>1</always_on>
    <update_rate>30</update_rate>
    <visualize>true</visualize>
  </sensor>
</gazebo>
```

### LiDAR
```xml
<gazebo reference="laser_link">
  <sensor name="laser" type="ray">
    <ray>
      <scan>
        <horizontal>
          <samples>720</samples>
          <resolution>1</resolution>
          <min_angle>-1.570796</min_angle>
          <max_angle>1.570796</max_angle>
        </horizontal>
      </scan>
      <range>
        <min>0.1</min>
        <max>30.0</max>
        <resolution>0.01</resolution>
      </range>
    </ray>
    <always_on>1</always_on>
    <update_rate>40</update_rate>
    <visualize>true</visualize>
  </sensor>
</gazebo>
```

## Common Gazebo Plugins

### Joint State Publisher
Publishes joint states to ROS 2:

```xml
<gazebo>
  <plugin filename="libgazebo_ros_joint_state_publisher.so" name="gazebo_ros_joint_state_publisher">
    <ros>
      <namespace>/my_robot</namespace>
    </ros>
    <update_rate>30</update_rate>
    <joint_name>joint1</joint_name>
    <joint_name>joint2</joint_name>
  </plugin>
</gazebo>
```

### Diff Drive Controller
For differential drive robots:

```xml
<gazebo>
  <plugin name="diff_drive" filename="libgazebo_ros_diff_drive.so">
    <ros>
      <namespace>/my_robot</namespace>
      <remapping>cmd_vel:=cmd_vel</remapping>
      <remapping>odom:=odom</remapping>
    </ros>
    <update_rate>30</update_rate>
    <left_joint>left_wheel_joint</left_joint>
    <right_joint>right_wheel_joint</right_joint>
    <wheel_separation>0.3</wheel_separation>
    <wheel_diameter>0.15</wheel_diameter>
    <max_wheel_torque>20</max_wheel_torque>
    <max_wheel_acceleration>1.0</max_wheel_acceleration>
    <publish_odom>true</publish_odom>
    <publish_odom_tf>true</publish_odom_tf>
    <odometry_frame>odom</odometry_frame>
    <robot_base_frame>base_link</robot_base_frame>
  </plugin>
</gazebo>
```

## Troubleshooting

### Common Issues
1. **Gazebo won't start**: Check graphics drivers and X11 forwarding if using SSH
2. **Robot falls through the ground**: Check mass/inertia values in URDF
3. **Simulation runs slowly**: Reduce physics update rate or simplify models
4. **Sensors not publishing**: Verify plugin configuration and topic names

### Performance Tips
- Simplify collision meshes (use boxes/cylinders instead of complex shapes)
- Reduce physics update rate for less critical simulations
- Use lower resolution for sensors during development
- Limit the number of active sensors in simulation

## Next Steps

After completing this module, you should be able to:
- Install and configure Gazebo for ROS 2 integration
- Launch Gazebo with custom worlds and robots
- Configure physics properties for your simulation
- Integrate sensors into your robot model
- Troubleshoot common Gazebo issues
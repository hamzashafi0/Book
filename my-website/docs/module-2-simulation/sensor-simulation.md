# Sensor Simulation in Gazebo

## Introduction

Sensor simulation is a critical component of realistic robotics simulation. In Gazebo, sensors are simulated with realistic noise, latency, and other physical properties that closely match their real-world counterparts. This module covers simulating various types of sensors for humanoid robots, including LiDAR, IMU, cameras, and more.

## Sensor Types in Gazebo

### Camera Sensors
Camera sensors simulate RGB, depth, or thermal cameras. They publish data in standard ROS 2 message formats.

#### Configuration Example
```xml
<gazebo reference="camera_link">
  <sensor name="camera" type="camera">
    <camera>
      <horizontal_fov>1.047</horizontal_fov>  <!-- 60 degrees -->
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>100</far>
      </clip>
      <noise>
        <type>gaussian</type>
        <mean>0.0</mean>
        <stddev>0.007</stddev>
      </noise>
    </camera>
    <always_on>1</always_on>
    <update_rate>30</update_rate>
    <visualize>true</visualize>
  </sensor>
</gazebo>
```

#### Depth Camera
```xml
<gazebo reference="depth_camera_link">
  <sensor name="depth_camera" type="depth">
    <camera>
      <horizontal_fov>1.047</horizontal_fov>
      <image>
        <width>640</width>
        <height>480</height>
      </image>
      <clip>
        <near>0.1</near>
        <far>10</far>
      </clip>
    </camera>
    <always_on>1</always_on>
    <update_rate>30</update_rate>
    <visualize>true</visualize>
  </sensor>
</gazebo>
```

### LiDAR (Ray) Sensors
LiDAR sensors simulate laser range finders and provide 2D or 3D point cloud data.

#### 2D LiDAR Configuration
```xml
<gazebo reference="laser_link">
  <sensor name="laser" type="ray">
    <ray>
      <scan>
        <horizontal>
          <samples>720</samples>
          <resolution>1</resolution>
          <min_angle>-1.570796</min_angle>  <!-- -90 degrees -->
          <max_angle>1.570796</max_angle>   <!-- 90 degrees -->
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

#### 3D LiDAR Configuration
```xml
<gazebo reference="lidar_link">
  <sensor name="lidar" type="ray">
    <ray>
      <scan>
        <horizontal>
          <samples>640</samples>
          <resolution>1</resolution>
          <min_angle>-3.14159</min_angle>
          <max_angle>3.14159</max_angle>
        </horizontal>
        <vertical>
          <samples>16</samples>
          <resolution>1</resolution>
          <min_angle>-0.261799</min_angle>  <!-- -15 degrees -->
          <max_angle>0.261799</max_angle>   <!-- 15 degrees -->
        </vertical>
      </scan>
      <range>
        <min>0.08</min>
        <max>10.0</max>
        <resolution>0.01</resolution>
      </range>
    </ray>
    <always_on>1</always_on>
    <update_rate>10</update_rate>
    <visualize>true</visualize>
  </sensor>
</gazebo>
```

### IMU (Inertial Measurement Unit)
IMU sensors provide orientation, angular velocity, and linear acceleration data.

```xml
<gazebo reference="imu_link">
  <sensor name="imu_sensor" type="imu">
    <always_on>true</always_on>
    <update_rate>100</update_rate>
    <visualize>false</visualize>
    <imu>
      <angular_velocity>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.0017</stddev>
            <bias_mean>0.00017</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.0017</stddev>
            <bias_mean>0.00017</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.0017</stddev>
            <bias_mean>0.00017</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </z>
      </angular_velocity>
      <linear_acceleration>
        <x>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.017</stddev>
            <bias_mean>0.017</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </x>
        <y>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.017</stddev>
            <bias_mean>0.017</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </y>
        <z>
          <noise type="gaussian">
            <mean>0.0</mean>
            <stddev>0.017</stddev>
            <bias_mean>0.017</bias_mean>
            <bias_stddev>0.001</bias_stddev>
          </noise>
        </z>
      </linear_acceleration>
    </imu>
  </sensor>
</gazebo>
```

### Force/Torque Sensors
These sensors measure forces and torques applied to joints.

```xml
<gazebo>
  <sensor name="ft_sensor" type="force_torque">
    <always_on>true</always_on>
    <update_rate>100</update_rate>
    <force_torque>
      <frame>sensor</frame>
      <measure_direction>from_parent_link</measure_direction>
    </force_torque>
  </sensor>
</gazebo>
```

## Sensor Noise and Realism

### Adding Realistic Noise
Real sensors have noise characteristics that should be simulated for realistic testing:

```xml
<sensor name="noisy_sensor" type="camera">
  <camera>
    <!-- camera configuration -->
  </camera>
  <noise>
    <type>gaussian</type>
    <mean>0.0</mean>
    <stddev>0.01</stddev>
    <bias_mean>0.0</bias_mean>
    <bias_stddev>0.0</bias_stddev>
  </noise>
</sensor>
```

### Types of Noise
- **Gaussian**: Most common, simulates random sensor errors
- **Bias**: Systematic offset in sensor readings
- **Drift**: Slow-changing bias over time

## ROS 2 Integration

### Sensor Message Types
Gazebo sensors publish to standard ROS 2 topics:

- **Camera**: `sensor_msgs/msg/Image`
- **Depth Camera**: `sensor_msgs/msg/Image` and `sensor_msgs/msg/PointCloud2`
- **LiDAR**: `sensor_msgs/msg/LaserScan` or `sensor_msgs/msg/PointCloud2`
- **IMU**: `sensor_msgs/msg/Imu`
- **Force/Torque**: `geometry_msgs/msg/WrenchStamped`

### Sensor Plugins
Gazebo uses plugins to interface with ROS 2:

```xml
<gazebo>
  <plugin filename="libgazebo_ros_camera.so" name="camera_controller">
    <ros>
      <namespace>/robot</namespace>
      <remapping>~/out:=camera/image_raw</remapping>
    </ros>
    <camera_name>camera</camera_name>
    <frame_name>camera_link</frame_name>
    <update_rate>30</update_rate>
  </plugin>
</gazebo>
```

## Humanoid-Specific Sensor Configurations

### Head-Mounted Sensors
For humanoid robots, common head-mounted sensors include:
- RGB-D cameras for vision
- Microphones for audio processing
- IMUs for head orientation

### Body-Mounted Sensors
- Force/torque sensors in feet for balance
- Joint position sensors for proprioception
- IMUs in torso and limbs for orientation

### Example: Humanoid Head Configuration
```xml
<!-- Head camera -->
<gazebo reference="head_camera_link">
  <sensor name="head_camera" type="camera">
    <camera>
      <horizontal_fov>1.047</horizontal_fov>
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>10</far>
      </clip>
    </camera>
    <always_on>1</always_on>
    <update_rate>30</update_rate>
    <visualize>true</visualize>
  </sensor>
</gazebo>

<!-- Head IMU -->
<gazebo reference="head_imu_link">
  <sensor name="head_imu" type="imu">
    <always_on>true</always_on>
    <update_rate>100</update_rate>
    <visualize>false</visualize>
  </sensor>
</gazebo>
```

## Performance Considerations

### Sensor Update Rates
- Higher update rates provide more data but require more computation
- Balance accuracy with performance requirements
- Consider the robot's processing capabilities

### Sensor Fusion
Simulate sensor fusion by combining data from multiple sensors:
- IMU + vision for robust localization
- LiDAR + camera for object detection
- Force/torque + joint position for manipulation

## Sensor Validation

### Testing Sensor Accuracy
1. **Static tests**: Verify sensor readings in known static conditions
2. **Dynamic tests**: Check sensor behavior during robot movement
3. **Calibration**: Validate that simulated sensors can be calibrated similarly to real sensors

### Verification Steps
1. Compare simulated sensor data with expected values
2. Test sensor behavior at extreme conditions
3. Validate sensor noise characteristics
4. Verify ROS 2 message formats and rates

## Troubleshooting Common Issues

### Sensor Not Publishing
- Check that the sensor plugin is loaded
- Verify topic names and namespaces
- Ensure the physics engine is running

### Poor Performance
- Reduce sensor update rates
- Lower sensor resolution
- Simplify sensor models

### Unrealistic Data
- Check noise parameters
- Verify sensor mounting position and orientation
- Validate physical properties

## Advanced Sensor Simulation

### Custom Sensors
Create custom sensors by writing Gazebo plugins that publish custom ROS 2 messages.

### Multi-Sensor Systems
Simulate complex sensor systems like:
- Multiple camera arrays
- Sensor networks
- Distributed sensor systems

## Best Practices

1. **Realistic noise**: Always include appropriate noise models
2. **Consistent frame IDs**: Use proper TF frame conventions
3. **Appropriate update rates**: Match real sensor capabilities
4. **Validation**: Test sensors in controlled scenarios
5. **Performance**: Balance realism with computational requirements

## Next Steps

After completing this module, you should be able to:
- Configure various types of sensors in Gazebo
- Add realistic noise models to sensor data
- Integrate sensors with ROS 2
- Validate sensor behavior in simulation
- Optimize sensor configurations for performance
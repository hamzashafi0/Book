# Physics Modeling in Gazebo

## Introduction

Physics modeling is crucial for creating realistic simulations of humanoid robots. Proper physics modeling ensures that your robot behaves realistically in the simulation environment, making the transition from simulation to real-world deployment more predictable and safe.

This module covers the principles of physics modeling in Gazebo, focusing on humanoid robot simulation.

## Understanding Physics in Gazebo

### Physics Engine Basics
Gazebo uses a physics engine (typically ODE - Open Dynamics Engine) to simulate the physical world. The physics engine calculates:
- Position and velocity of objects
- Collisions between objects
- Forces and torques applied to joints
- Contact forces between objects

### Key Physics Parameters

#### Time Step
The physics engine updates the simulation state at regular intervals. Smaller time steps provide more accurate simulation but require more computational resources:

```xml
<physics type="ode">
  <max_step_size>0.001</max_step_size>  <!-- 1ms time step -->
  <real_time_update_rate>1000.0</real_time_update_rate>
</physics>
```

#### Real Time Factor
Controls how fast the simulation runs compared to real time:

```xml
<physics type="ode">
  <real_time_factor>1.0</real_time_factor>  <!-- Real-time simulation -->
</physics>
```

## Mass and Inertia

### Importance of Proper Mass Values
For humanoid robots, accurate mass properties are essential for realistic movement and stability. Each link in your robot should have proper mass and inertia values.

### Calculating Inertia
For simple geometric shapes, you can calculate inertia using standard formulas:

- **Box**: For a box of mass m and dimensions (x, y, z):
  - Ixx = m * (y² + z²) / 12
  - Iyy = m * (x² + z²) / 12
  - Izz = m * (x² + y²) / 12

- **Cylinder**: For a cylinder of mass m, radius r, and height h:
  - Ixx = Iyy = m * (3*r² + h²) / 12
  - Izz = m * r² / 2

- **Sphere**: For a sphere of mass m and radius r:
  - Ixx = Iyy = Izz = 2 * m * r² / 5

### Setting Inertia in URDF
```xml
<link name="link_name">
  <inertial>
    <mass value="1.0"/>
    <inertia ixx="0.1" ixy="0.0" ixz="0.0"
             iyy="0.1" iyz="0.0" izz="0.1"/>
  </inertial>
</link>
```

### Tools for Inertia Calculation
- **MeshLab**: Calculate mass properties of complex meshes
- **FreeCAD**: Calculate inertia for CAD models
- **SolidWorks**: Built-in mass property tools

## Collision Models

### Collision vs Visual Geometry
- **Visual**: Defines how the object appears (for rendering)
- **Collision**: Defines how the object interacts physically (for physics simulation)

Collision geometry can be simplified compared to visual geometry for performance:

```xml
<link name="complex_link">
  <visual>
    <geometry>
      <mesh filename="complex_shape.dae"/>
    </geometry>
  </visual>
  <collision>
    <geometry>
      <box size="0.1 0.1 0.1"/>  <!-- Simplified collision -->
    </geometry>
  </collision>
</link>
```

### Types of Collision Geometry
- **Primitive shapes**: Box, cylinder, sphere (fastest)
- **Meshes**: Accurate but computationally expensive
- **Compound**: Multiple simple shapes combined

## Contact Parameters

### Friction
Controls how objects interact when in contact:

```xml
<gazebo reference="link_name">
  <mu1>0.5</mu1>  <!-- Primary friction coefficient -->
  <mu2>0.5</mu2>  <!-- Secondary friction coefficient -->
  <kp>1000000000000.0</kp>  <!-- Contact stiffness -->
  <kd>1.0</kd>    <!-- Contact damping -->
</gazebo>
```

### Bounce
Controls restitution (bounciness):

```xml
<gazebo reference="link_name">
  <bounce>
    <restitution_coefficient>0.1</restitution_coefficient>
    <threshold>100000</threshold>
  </bounce>
</gazebo>
```

## Joint Dynamics

### Joint Limits
Define the range of motion for each joint:

```xml
<joint name="joint_name" type="revolute">
  <parent link="parent_link"/>
  <child link="child_link"/>
  <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
</joint>
```

### Joint Friction and Damping
Simulate real-world joint characteristics:

```xml
<joint name="joint_name" type="revolute">
  <dynamics damping="0.1" friction="0.0"/>
</joint>
```

## Humanoid-Specific Considerations

### Center of Mass
For humanoid robots, especially for bipedal locomotion, the center of mass is critical. The center of mass should remain within the support polygon (area of contact with the ground) to maintain balance.

### Stability
Consider the following for stable humanoid simulation:

- Lower center of mass for increased stability
- Appropriate foot size and friction for stable stance
- Proper mass distribution across the body

### Walking Simulation
For bipedal locomotion:

1. **Foot-ground contact**: Ensure proper contact geometry and friction
2. **Balance control**: Simulate balance control algorithms in your controllers
3. **Simplified models**: Consider simplified models (like inverted pendulum) for planning

## Physics Debugging

### Common Issues and Solutions

1. **Robot falls through ground**:
   - Check mass values (must be positive)
   - Verify collision geometry is defined
   - Ensure links are connected with proper joints

2. **Robot behaves erratically**:
   - Reduce time step size
   - Check for intersecting collision geometries
   - Verify inertia values

3. **Simulation is slow**:
   - Simplify collision meshes
   - Reduce number of contact points
   - Increase time step (with caution)

### Debugging Commands
```bash
# Check robot state
ros2 run robot_state_publisher robot_state_publisher --ros-args -p robot_description:=$(cat robot.urdf)

# View TF tree
ros2 run tf2_tools view_frames

# Monitor joint states
ros2 topic echo /joint_states
```

## Advanced Physics Topics

### Multi-Body Dynamics
For complex robots with multiple interacting parts, consider:
- Proper constraint definition
- Correct joint ordering
- Appropriate solver settings

### Soft Body Simulation
For more advanced simulations, Gazebo supports soft body physics, though this requires more computational resources.

### Fluid Simulation
Limited fluid simulation capabilities are available for underwater or fluid-robot interactions.

## Performance Optimization

### Physics Parameters for Performance
- **Max step size**: Balance accuracy vs. performance (0.001 to 0.01)
- **Update rate**: Higher for more responsive simulation
- **CFM and ERP**: Adjust for stability vs. performance

### Simplification Strategies
1. **Simplified collision geometry**: Use primitives instead of complex meshes
2. **Reduced joint limits**: Only simulate necessary degrees of freedom
3. **Selective physics**: Disable physics for static parts

## Validation

### Verification Steps
1. **Static stability**: Check if robot stands stably in simulation
2. **Kinematic accuracy**: Verify joint limits and ranges of motion
3. **Dynamic behavior**: Test basic movements and interactions
4. **Parameter consistency**: Ensure mass and inertia values are reasonable

## Best Practices

1. **Start simple**: Begin with basic shapes and add complexity gradually
2. **Use real-world values**: Base mass and inertia on actual robot specifications
3. **Test frequently**: Validate physics behavior at each development step
4. **Document assumptions**: Keep track of physics simplifications and assumptions
5. **Iterate**: Physics modeling often requires multiple iterations to achieve realistic behavior

## Next Steps

After completing this module, you should be able to:
- Define proper mass and inertia properties for robot links
- Configure collision geometry for performance and accuracy
- Set up realistic joint dynamics for humanoid robots
- Debug common physics-related issues in simulation
- Optimize physics simulation for your specific requirements
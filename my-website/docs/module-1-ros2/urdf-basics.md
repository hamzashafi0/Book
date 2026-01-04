# URDF Basics

## Introduction

URDF (Unified Robot Description Format) is an XML format for representing a robot model. URDF files describe the physical and visual properties of a robot, including its links, joints, and other components. This module covers the basics of URDF for humanoid robots.

## URDF Structure

A URDF file contains the following main elements:

- **robot**: The root element that contains the entire robot description
- **link**: Represents a rigid body (e.g., a robot part like an arm, leg, or base)
- **joint**: Defines the connection between two links, specifying how they can move relative to each other

## Basic URDF Elements

### Robot Element
The robot element is the root of the URDF file and must have a name attribute:

```xml
<robot name="my_robot">
  <!-- Links and joints go here -->
</robot>
```

### Link Element
A link represents a rigid body with visual, collision, and inertial properties:

```xml
<link name="link_name">
  <visual>
    <geometry>
      <box size="0.1 0.1 0.1"/>
    </geometry>
    <material name="red">
      <color rgba="1 0 0 1"/>
    </material>
  </visual>
  <collision>
    <geometry>
      <box size="0.1 0.1 0.1"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="1.0"/>
    <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
  </inertial>
</link>
```

### Joint Element
A joint connects two links and defines how they can move relative to each other:

```xml
<joint name="joint_name" type="revolute">
  <parent link="parent_link_name"/>
  <child link="child_link_name"/>
  <origin xyz="0 0 0.1" rpy="0 0 0"/>
  <axis xyz="0 0 1"/>
  <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
</joint>
```

## Joint Types

- **fixed**: No movement between parent and child
- **revolute**: Rotational joint with one degree of freedom
- **prismatic**: Linear joint with one degree of freedom
- **continuous**: Like revolute but unlimited rotation
- **floating**: Six degrees of freedom
- **planar**: Movement on a plane

## URDF for Humanoid Robots

Humanoid robots have a specific structure with links for the body parts and joints for the connections:

```xml
<robot name="humanoid_robot">
  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 0.8"/>
      </material>
    </visual>
  </link>

  <!-- Head -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="white">
        <color rgba="1 1 1 0.8"/>
      </material>
    </visual>
  </link>

  <joint name="base_to_head" type="fixed">
    <parent link="base_link"/>
    <child link="head"/>
    <origin xyz="0 0 0.2"/>
  </joint>

  <!-- Left Arm -->
  <link name="left_upper_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 0.8"/>
      </material>
    </visual>
  </link>

  <joint name="left_shoulder" type="revolute">
    <parent link="base_link"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.2 0 0" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>
</robot>
```

## URDF with Gazebo Integration

To make URDF work properly in Gazebo simulation, additional elements are needed:

```xml
<gazebo reference="link_name">
  <material>Gazebo/Blue</material>
  <mu1>0.2</mu1>
  <mu2>0.2</mu2>
</gazebo>

<gazebo>
  <plugin name="joint_state_publisher" filename="libgazebo_ros_joint_state_publisher.so">
    <joint_name>joint_name</joint_name>
  </plugin>
</gazebo>
```

## Best Practices

- Use meaningful names for links and joints
- Ensure proper mass and inertia values for realistic simulation
- Define joint limits to prevent unrealistic movements
- Use fixed joints for parts that should not move relative to each other
- Test your URDF in Gazebo to ensure it behaves as expected

## Common URDF Snippets

### Box Geometry
```xml
<geometry>
  <box size="0.1 0.2 0.3"/>
</geometry>
```

### Cylinder Geometry
```xml
<geometry>
  <cylinder length="0.1" radius="0.05"/>
</geometry>
```

### Sphere Geometry
```xml
<geometry>
  <sphere radius="0.05"/>
</geometry>
```

### Inertial Properties
```xml
<inertial>
  <mass value="1.0"/>
  <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
</inertial>
```

## Next Steps

After completing this module, you should be able to:
- Create basic URDF files for robot models
- Define links and joints for humanoid robots
- Add visual and collision properties
- Integrate URDF with Gazebo simulation
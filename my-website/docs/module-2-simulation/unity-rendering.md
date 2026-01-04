# Unity Rendering for Humanoid Robotics

## Introduction

Unity is a powerful 3D rendering engine that can be used for creating photorealistic environments and human-robot interaction (HRI) visualizations. While Gazebo excels at physics simulation, Unity provides advanced rendering capabilities that can enhance the visualization of robotic systems and improve the human-robot interaction experience.

This module covers using Unity for rendering humanoid robot simulations and HRI applications.

## Unity in Robotics Context

### Unity vs. Gazebo
While Gazebo is primarily a physics simulation engine with rendering capabilities, Unity is a dedicated rendering engine with game engine features. For robotics applications, Unity can be used for:

- Photorealistic visualization
- Human-robot interaction interfaces
- Training environments for perception systems
- User interfaces and control panels
- Data visualization

### Integration Approaches
Unity can be integrated with ROS 2 through several approaches:
- ROS# (ROS Bridge for Unity)
- Custom TCP/UDP communication
- ROS Bridge with JSON messages
- Shared memory or file-based communication

## Setting Up Unity for Robotics

### System Requirements
- Windows 10/11 or macOS 10.14+
- Unity Hub (recommended for version management)
- Unity 2021.3 LTS or newer
- NVIDIA GPU with updated drivers (for best performance)
- VRAM: 4GB+ recommended

### Unity Installation
1. Download Unity Hub from unity.com
2. Install Unity Hub and create an account
3. Install Unity 2021.3 LTS or newer
4. Install additional modules if needed (Linux Build Support, etc.)

### ROS# Integration
ROS# is a Unity package that enables communication with ROS 2:

1. Import the ROS# package into your Unity project
2. Configure the ROS connection settings
3. Create publishers and subscribers in Unity

## Creating Humanoid Robot Models in Unity

### Importing Robot Models
Unity can import robot models in several formats:
- **FBX**: Most common 3D format
- **OBJ**: Wavefront OBJ format
- **DAE**: Collada format
- **URDF**: With plugins that convert URDF to Unity format

### Robot Model Setup
1. **Import the model**: Import your robot model into Unity
2. **Set up hierarchy**: Organize the model with proper parent-child relationships
3. **Configure joints**: Set up Unity's joint components to match the robot's kinematics
4. **Add colliders**: Add collision detection for physical interactions
5. **Set up materials**: Apply appropriate materials and textures

### Example Robot Import Process
```csharp
// Example script to process imported robot model
using UnityEngine;

public class RobotModelProcessor : MonoBehaviour
{
    public void ProcessRobotModel()
    {
        // Find all joint components
        Transform[] joints = GetComponentsInChildren<Transform>();

        foreach (Transform joint in joints)
        {
            // Configure joint properties
            ConfigurableJoint configJoint = joint.GetComponent<ConfigurableJoint>();
            if (configJoint == null)
            {
                configJoint = joint.gameObject.AddComponent<ConfigurableJoint>();
            }

            // Set joint limits and properties based on robot specifications
            SetJointProperties(configJoint, joint.name);
        }
    }

    private void SetJointProperties(ConfigurableJoint joint, string jointName)
    {
        // Configure joint based on robot's URDF specifications
        // This would typically read from a configuration file
    }
}
```

## Human-Robot Interaction (HRI) in Unity

### User Interface Design
Unity provides powerful UI tools for creating HRI interfaces:

1. **Canvas**: The root object for UI elements
2. **Panels**: Organize UI content
3. **Buttons**: For user input
4. **Sliders**: For parameter adjustment
5. **Text**: For information display

### Example HRI Interface
```csharp
using UnityEngine;
using UnityEngine.UI;

public class RobotControlPanel : MonoBehaviour
{
    public Button moveForwardButton;
    public Button moveBackwardButton;
    public Slider speedSlider;
    public Text statusText;

    void Start()
    {
        // Set up button listeners
        moveForwardButton.onClick.AddListener(MoveForward);
        moveBackwardButton.onClick.AddListener(MoveBackward);
        speedSlider.onValueChanged.AddListener(UpdateSpeed);
    }

    void MoveForward()
    {
        // Send command to robot via ROS connection
        SendCommand("move_forward", speedSlider.value);
        statusText.text = "Moving forward...";
    }

    void MoveBackward()
    {
        SendCommand("move_backward", speedSlider.value);
        statusText.text = "Moving backward...";
    }

    void UpdateSpeed(float speed)
    {
        // Update speed parameter
        statusText.text = $"Speed: {speed:F2}";
    }

    void SendCommand(string command, float parameter)
    {
        // Implementation would send command via ROS connection
    }
}
```

## Physics Simulation in Unity

### Unity Physics vs. Gazebo
Unity's physics engine (NVIDIA PhysX) is optimized for gaming and real-time applications. While not as accurate as Gazebo's physics for robotics, it can still be useful for:

- Real-time visualization of physics interactions
- Preliminary testing of robot behaviors
- Interactive demonstrations

### Configuring Physics Properties
```csharp
using UnityEngine;

public class RobotPhysicsSetup : MonoBehaviour
{
    public void ConfigurePhysicsProperties()
    {
        Rigidbody[] rigidbodies = GetComponentsInChildren<Rigidbody>();

        foreach (Rigidbody rb in rigidbodies)
        {
            // Configure mass based on robot specifications
            rb.mass = GetMassForLink(rb.name);

            // Configure drag and angular drag
            rb.drag = 0.1f;
            rb.angularDrag = 0.05f;

            // Freeze rotation if not needed for this link
            if (IsFixedLink(rb.name))
            {
                rb.constraints = RigidbodyConstraints.FreezeRotation;
            }
        }
    }

    private float GetMassForLink(string linkName)
    {
        // Return mass based on robot's URDF specifications
        // This would typically read from a configuration file
        return 1.0f; // default
    }

    private bool IsFixedLink(string linkName)
    {
        // Determine if this link should have fixed rotation
        return false; // default
    }
}
```

## Unity-ROS Communication

### Setting Up ROS Bridge
1. **Install rosbridge_suite**:
```bash
sudo apt install ros-humble-rosbridge-suite
```

2. **Launch ROS Bridge**:
```bash
ros2 launch rosbridge_server rosbridge_websocket_launch.xml
```

3. **Configure Unity to connect** to the WebSocket server

### Example Communication Script
```csharp
using UnityEngine;
using RosSharp;

public class UnityRosBridge : MonoBehaviour
{
    private RosSocket rosSocket;

    void Start()
    {
        // Connect to ROS bridge
        ConnectToRos();
    }

    private void ConnectToRos()
    {
        // Connect to ROS bridge server (typically on localhost:9090)
        string rosBridgeUrl = "ws://127.0.0.1:9090";
        rosSocket = new RosSocket(new RosSharp.WebSocketNetTransport(rosBridgeUrl));

        // Subscribe to robot joint states
        rosSocket.Subscribe<sensor_msgs.JointState>("/joint_states", JointStateCallback);

        // Publish commands to robot
        // Publisher will be set up as needed
    }

    private void JointStateCallback(sensor_msgs.JointState jointState)
    {
        // Update Unity robot model based on joint states
        UpdateRobotModel(jointState);
    }

    private void UpdateRobotModel(sensor_msgs.JointState jointState)
    {
        // Update the Unity robot model based on received joint states
        for (int i = 0; i < jointState.name.Count; i++)
        {
            string jointName = jointState.name[i];
            float jointPosition = (float)jointState.position[i];

            // Find and update the corresponding joint in Unity
            Transform jointTransform = FindJointByName(jointName);
            if (jointTransform != null)
            {
                // Update the joint's rotation/position
                UpdateJoint(jointTransform, jointPosition);
            }
        }
    }

    private Transform FindJointByName(string name)
    {
        // Find joint by name in the Unity hierarchy
        Transform[] allChildren = GetComponentsInChildren<Transform>();
        foreach (Transform child in allChildren)
        {
            if (child.name == name)
                return child;
        }
        return null;
    }

    private void UpdateJoint(Transform joint, float position)
    {
        // Update the joint based on the position
        // The exact implementation depends on the joint type
        joint.localEulerAngles = new Vector3(0, position * Mathf.Rad2Deg, 0);
    }
}
```

## Photorealistic Environment Creation

### Environment Design Principles
1. **Realistic lighting**: Use physically-based lighting
2. **High-quality textures**: Use PBR materials
3. **Proper scaling**: Ensure correct scale for robot interactions
4. **Performance optimization**: Balance quality with performance

### Lighting Setup
```csharp
using UnityEngine;

public class EnvironmentLighting : MonoBehaviour
{
    public Light mainLight;
    public Light[] fillLights;
    public ReflectionProbe reflectionProbe;

    void Start()
    {
        SetupLighting();
    }

    void SetupLighting()
    {
        // Configure main directional light
        mainLight.type = LightType.Directional;
        mainLight.intensity = 1.0f;
        mainLight.color = Color.white;

        // Set up shadows
        mainLight.shadows = LightShadows.Soft;
        mainLight.shadowStrength = 0.8f;

        // Configure reflection probe for realistic reflections
        reflectionProbe.mode = ReflectionProbeMode.Realtime;
        reflectionProbe.refreshMode = ReflectionProbeRefreshMode.OnAwake;
    }
}
```

### Creating Interactive Environments
Unity allows for creating interactive environments where users can manipulate objects and test robot behaviors:

1. **Interactive objects**: Objects that respond to user input
2. **Collision detection**: Detecting when robot interacts with environment
3. **Animation**: Smooth transitions and movements
4. **Audio**: Sound effects for enhanced experience

## Performance Optimization

### Rendering Optimization
1. **LOD (Level of Detail)**: Use simpler models when far from camera
2. **Occlusion Culling**: Don't render objects not visible to camera
3. **Lightmap baking**: Pre-calculate static lighting
4. **Texture atlasing**: Combine multiple textures into single texture

### Physics Optimization
1. **Simplified collision meshes**: Use simple shapes for physics
2. **Fixed timestep**: Use consistent physics update rate
3. **Joint limits**: Properly constrain joint movements

## Unity Packages for Robotics

### Useful Packages
- **Unity Robotics Hub**: Collection of tools for robotics simulation
- **ML-Agents**: For AI training in Unity environments
- **XR packages**: For VR/AR applications
- **Timeline**: For creating robot demonstrations

### Installation
1. Open Unity Package Manager (Window > Package Manager)
2. Browse or add packages by name
3. Install and configure as needed

## Best Practices

### Design Principles
1. **User-centered design**: Design interfaces for the target users
2. **Consistency**: Maintain consistent interaction patterns
3. **Feedback**: Provide clear feedback for user actions
4. **Accessibility**: Ensure interfaces are usable by all users

### Development Practices
1. **Version control**: Use Git for Unity projects (with .gitignore for build files)
2. **Modular design**: Create reusable components
3. **Testing**: Test in multiple scenarios and lighting conditions
4. **Documentation**: Document all custom scripts and components

## Integration with AI Systems

### Perception Training
Unity can generate synthetic data for training perception systems:

1. **Variety of scenarios**: Create diverse environments
2. **Ground truth data**: Generate labeled training data
3. **Domain randomization**: Vary textures, lighting, and objects

### Example Data Generation Script
```csharp
using UnityEngine;

public class SyntheticDataGenerator : MonoBehaviour
{
    public Camera sceneCamera;
    public GameObject[] objectsToRandomize;

    [ContextMenu("Generate Training Data")]
    public void GenerateTrainingData()
    {
        // Randomize environment
        RandomizeEnvironment();

        // Capture image
        CaptureImage();

        // Save with ground truth
        SaveGroundTruth();
    }

    private void RandomizeEnvironment()
    {
        foreach (GameObject obj in objectsToRandomize)
        {
            // Randomize position, rotation, and appearance
            obj.transform.position = new Vector3(
                Random.Range(-5f, 5f),
                Random.Range(0f, 2f),
                Random.Range(-5f, 5f)
            );

            obj.transform.rotation = Random.rotation;

            // Randomize material properties
            Renderer renderer = obj.GetComponent<Renderer>();
            if (renderer != null)
            {
                renderer.material.color = Random.ColorHSV();
            }
        }
    }

    private void CaptureImage()
    {
        // Capture image from camera
        // Implementation would capture and save image
    }

    private void SaveGroundTruth()
    {
        // Save ground truth information
        // Implementation would save object poses, etc.
    }
}
```

## Troubleshooting

### Common Issues
1. **Performance problems**: Optimize assets and reduce draw calls
2. **Connection issues**: Check ROS bridge and network settings
3. **Model import problems**: Verify model format and scale
4. **Physics instability**: Adjust physics settings and constraints

### Debugging Tips
1. Use Unity's Profiler to identify performance bottlenecks
2. Check ROS bridge logs for communication issues
3. Verify coordinate system compatibility between Unity and ROS
4. Test with simple models first before complex robots

## Next Steps

After completing this module, you should be able to:
- Set up Unity for robotics applications
- Import and configure robot models
- Create HRI interfaces in Unity
- Establish communication between Unity and ROS
- Optimize Unity environments for performance
- Generate synthetic data for AI training
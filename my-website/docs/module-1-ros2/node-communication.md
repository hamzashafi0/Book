# Node Communication

## Introduction

Node communication is the core of ROS 2 functionality. This module covers how nodes communicate with each other using topics, services, and actions. Understanding these communication patterns is essential for building distributed robotic systems.

## Communication Patterns

### Publisher/Subscriber (Topics)

The publisher/subscriber pattern is the most common communication pattern in ROS 2. Publishers send messages to topics, and subscribers receive messages from topics. This allows for decoupled communication between nodes.

**Key Characteristics:**
- Asynchronous communication
- One-to-many or many-to-many communication
- Data is sent continuously or periodically
- Uses DDS (Data Distribution Service) middleware

**Example Publisher:**
```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class TalkerNode(Node):
    def __init__(self):
        super().__init__('talker')
        self.publisher = self.create_publisher(String, 'chatter', 10)
        timer_period = 0.5
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1
```

**Example Subscriber:**
```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class ListenerNode(Node):
    def __init__(self):
        super().__init__('listener')
        self.subscription = self.create_subscription(
            String,
            'chatter',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')
```

### Services (Request/Reply)

Services provide synchronous request/reply communication. A client sends a request to a service server, which processes the request and sends back a response.

**Key Characteristics:**
- Synchronous communication
- One-to-one communication
- Request/response pattern
- Blocking call until response is received

**Example Service Server:**
```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class AddTwoIntsService(Node):
    def __init__(self):
        super().__init__('add_two_ints_service')
        self.srv = self.create_service(
            AddTwoInts,
            'add_two_ints',
            self.add_two_ints_callback
        )

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Returning {response.sum}')
        return response
```

**Example Service Client:**
```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class AddTwoIntsClient(Node):
    def __init__(self):
        super().__init__('add_two_ints_client')
        self.cli = self.create_client(AddTwoInts, 'add_two_ints')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')
        self.req = AddTwoInts.Request()

    def send_request(self, a, b):
        self.req.a = a
        self.req.b = b
        self.future = self.cli.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)
        return self.future.result()
```

### Actions (Long-running Tasks)

Actions are used for long-running tasks that provide feedback and can be canceled. They're ideal for tasks like navigation or manipulation.

**Key Characteristics:**
- Asynchronous with feedback
- Support for goal preemption
- Goal, feedback, and result messages
- Built on top of services and topics

## Quality of Service (QoS) Settings

QoS settings allow you to configure the reliability and durability of message passing:

```python
from rclpy.qos import QoSProfile, QoSReliabilityPolicy, QoSHistoryPolicy

# Create a QoS profile
qos_profile = QoSProfile(
    depth=10,
    reliability=QoSReliabilityPolicy.RELIABLE,  # or BEST_EFFORT
    history=QoSHistoryPolicy.KEEP_LAST,        # or KEEP_ALL
    durability=QoSDurabilityPolicy.VOLATILE    # or TRANSIENT_LOCAL
)

publisher = self.create_publisher(String, 'topic_name', qos_profile)
```

## Common Message Types

ROS 2 provides many standard message types:

- **std_msgs**: Basic data types (Int8, Float64, String, etc.)
- **geometry_msgs**: 3D geometric primitives (Point, Pose, Vector3, etc.)
- **sensor_msgs**: Sensor data (LaserScan, Image, JointState, etc.)
- **nav_msgs**: Navigation messages (Odometry, Path, OccupancyGrid, etc.)
- **action_msgs**: Action-specific messages

## Communication Best Practices

1. **Topic Naming Conventions:**
   - Use descriptive names
   - Use forward slashes to organize topics hierarchically
   - Avoid special characters

2. **Service Naming:**
   - Use verbs to describe the action (e.g., `/get_state`, `/set_position`)
   - Keep names short but descriptive

3. **Message Design:**
   - Keep messages small for efficiency
   - Use appropriate data types
   - Consider frequency of message publication

4. **Error Handling:**
   - Handle connection failures gracefully
   - Implement timeouts for services
   - Use appropriate QoS settings for your use case

## Communication Patterns for AI Integration

When integrating AI models with robotic systems:

1. **Sensor Data Pipeline:**
   - Publishers: Sensor nodes publish data (camera, LIDAR, IMU)
   - Subscribers: AI nodes subscribe to sensor data for processing

2. **Command Pipeline:**
   - Publishers: AI nodes publish commands for robot control
   - Subscribers: Robot control nodes receive and execute commands

3. **State Monitoring:**
   - Services: Query robot state when needed
   - Actions: Execute complex behaviors with feedback

## Debugging Communication

Use these tools to debug communication issues:

- `ros2 topic list`: List all topics
- `ros2 topic echo <topic_name>`: View messages on a topic
- `ros2 service list`: List all services
- `ros2 node list`: List all nodes
- `ros2 run rqt_graph rqt_graph`: Visualize the node graph

## Next Steps

After completing this module, you should be able to:
- Design appropriate communication patterns for your robotic system
- Implement publishers and subscribers for data exchange
- Create services for request/reply interactions
- Configure QoS settings for your specific requirements
- Debug communication issues between nodes
# ROS 2 Fundamentals

## Introduction

ROS 2 (Robot Operating System 2) is a flexible framework for writing robot software. It's a collection of tools, libraries, and conventions that aim to simplify the task of creating complex and robust robot behavior across a wide variety of robot platforms.

In this module, you'll learn the fundamental concepts of ROS 2 that are essential for connecting AI models to physical robotic systems.

## Key Concepts

### Nodes
A node is a process that performs computation. Nodes are the fundamental unit of ROS 2 programs, and they can be written in different programming languages. In ROS 2, a single application may have multiple nodes running.

### Topics and Messages
Topics are named buses over which nodes exchange messages. Messages are the data packets sent from publishers to subscribers over topics.

### Services
Services provide a request/reply interaction pattern between nodes. A service client sends a request message and waits for a response from a service server.

### Actions
Actions are a more complex interaction pattern that allows for long-running tasks with feedback and the ability to cancel.

## ROS 2 Architecture

ROS 2 uses a DDS (Data Distribution Service) implementation for communication between nodes. This provides a middleware that enables:

- Discovery: Nodes automatically find each other
- Communication: Reliable message passing
- Quality of Service (QoS): Configurable reliability and performance settings

## Setting Up Your First ROS 2 Node

Here's a basic example of a ROS 2 node that publishes messages:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class TalkerNode(Node):
    def __init__(self):
        super().__init__('talker')
        self.publisher = self.create_publisher(String, 'chatter', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    talker = TalkerNode()
    rclpy.spin(talker)
    talker.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Publisher/Subscriber Pattern

The publisher/subscriber pattern is the most common communication pattern in ROS 2. Publishers send messages to topics, and subscribers receive messages from topics. This allows for decoupled communication between nodes.

## Services and Clients

Services provide a synchronous request/reply pattern. Here's an example of a service server:

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class MinimalService(Node):

    def __init__(self):
        super().__init__('minimal_service')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Returning {response.sum}')
        return response

def main(args=None):
    rclpy.init(args=args)
    minimal_service = MinimalService()
    rclpy.spin(minimal_service)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Next Steps

After completing this module, you should be familiar with:
- Creating and running ROS 2 nodes
- Publishing and subscribing to topics
- Creating and using services
- Understanding the ROS 2 architecture
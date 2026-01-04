# Quickstart Guide: Physical AI & Humanoid Robotics Book

## Prerequisites

### Hardware Requirements
- **Development Workstation**: RTX 4070 Ti minimum, RTX 3090/4090 recommended
- **Edge Hardware**: Jetson Orin Nano 8GB or Jetson NX 16GB for inference only
- **System Memory**: 32GB RAM minimum, 64GB recommended

### Software Requirements
- **Operating System**: Ubuntu 22.04 LTS
- **ROS 2**: Humble Hawksbill or Iron Irwini (native installation required)
- **Docker**: For containerized simulation environments
- **NVIDIA Container Toolkit**: For GPU-accelerated containers

## Setup Instructions

### 1. Install ROS 2 (Humble/Iron)
```bash
# Add ROS 2 repository
sudo apt update && sudo apt install -y curl gnupg lsb-release
sudo curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key -o /usr/share/keyrings/ros-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null

# Install ROS 2 packages
sudo apt update
sudo apt install -y ros-humble-desktop ros-humble-cv-bridge ros-humble-tf2-tools python3-colcon-common-extensions
source /opt/ros/humble/setup.bash
```

### 2. Install Gazebo and Simulation Tools
```bash
# Install Gazebo Garden
sudo apt install -y gz-garden

# Install robot simulation packages
sudo apt install -y ros-humble-gazebo-ros-pkgs ros-humble-gazebo-ros2-control ros-humble-ros2-control ros-humble-ros2-controllers
```

### 3. Install NVIDIA Isaac Tools
```bash
# Install Isaac ROS dependencies
sudo apt install -y ros-humble-isaac-ros-* ros-humble-nav2-*

# Install Isaac Sim (requires NVIDIA developer account)
# Download from https://developer.nvidia.com/isaac-sim
```

### 4. Set Up Development Environment
```bash
# Create workspace
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws

# Install Python dependencies
pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
pip3 install openai-whisper transformers

# Build workspace
source /opt/ros/humble/setup.bash
colcon build --symlink-install
source install/setup.bash
```

## First Module: ROS 2 Fundamentals

### Create Your First ROS 2 Node
```python
# Create file: ~/ros2_ws/src/my_robot_tutorials/my_robot_tutorials/talker.py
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

### Run the Node
```bash
cd ~/ros2_ws
source install/setup.bash
python3 src/my_robot_tutorials/my_robot_tutorials/talker.py
```

### In Another Terminal, Listen to the Messages
```bash
cd ~/ros2_ws
source install/setup.bash
ros2 topic echo /chatter std_msgs/msg/String
```

## Next Steps

1. Complete Module 1: ROS 2 Fundamentals
2. Proceed to Module 2: Gazebo Simulation
3. Continue with Module 3: NVIDIA Isaac Platform
4. Finish with Module 4: Vision-Language-Action Pipeline

## Troubleshooting

### Common Issues
- **GPU not detected**: Ensure NVIDIA drivers are properly installed and CUDA is working
- **ROS 2 packages not found**: Source the setup.bash file in each new terminal
- **Simulation performance poor**: Check GPU resources and consider reducing simulation complexity

### Getting Help
- Check the documentation in the Docusaurus site
- Review the simulation scenarios in the simulation directory
- Join the community forums for additional support
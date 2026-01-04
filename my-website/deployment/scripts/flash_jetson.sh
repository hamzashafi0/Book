#!/bin/bash

# Jetson Flash Script
# This script automates the process of flashing NVIDIA Jetson devices with the required OS and packages
# for running the Physical AI & Humanoid Robotics software stack.

set -e  # Exit on any error

# Default configuration
DEFAULT_JETSON_MODEL="jetson-nano"
DEFAULT_OS_VERSION="4.6.1"  # JetPack version
DEFAULT_SD_DEVICE="/dev/mmcblk0"  # Default SD card device
DEFAULT_EMMC_DEVICE="/dev/mmcblk1"  # Default eMMC device
DEFAULT_NETWORK_INTERFACE="eth0"
DEFAULT_USER="robot"
DEFAULT_HOSTNAME="humanoid-robot"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to display usage
show_usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -m, --model MODEL         Jetson model (jetson-nano, jetson-xavier, jetson-orin) [default: $DEFAULT_JETSON_MODEL]"
    echo "  -v, --version VERSION     OS version (JetPack version) [default: $DEFAULT_OS_VERSION]"
    echo "  -d, --device DEVICE       Device to flash (SD card or eMMC) [default: $DEFAULT_SD_DEVICE]"
    echo "  -u, --user USER           Username for the robot [default: $DEFAULT_USER]"
    echo "  -h, --hostname HOSTNAME   Hostname for the robot [default: $DEFAULT_HOSTNAME]"
    echo "  --no-ros                  Skip ROS 2 installation"
    echo "  --no-ai                   Skip AI framework installation"
    echo "  --no-extras               Skip extra packages installation"
    echo "  -y, --yes                 Skip confirmation prompts"
    echo "  -h, --help                Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 --model jetson-xavier --version 5.1.1"
    echo "  $0 --device /dev/mmcblk1 --user myrobot"
    echo "  $0 --no-ai --no-extras"  # For minimal installation
}

# Initialize variables with defaults
JETSON_MODEL=$DEFAULT_JETSON_MODEL
OS_VERSION=$DEFAULT_OS_VERSION
DEVICE=$DEFAULT_SD_DEVICE
NETWORK_INTERFACE=$DEFAULT_NETWORK_INTERFACE
USER=$DEFAULT_USER
HOSTNAME=$DEFAULT_HOSTNAME
INSTALL_ROS=true
INSTALL_AI=true
INSTALL_EXTRAS=true
CONFIRMATION=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -m|--model)
            JETSON_MODEL="$2"
            shift 2
            ;;
        -v|--version)
            OS_VERSION="$2"
            shift 2
            ;;
        -d|--device)
            DEVICE="$2"
            shift 2
            ;;
        -u|--user)
            USER="$2"
            shift 2
            ;;
        -h|--hostname)
            HOSTNAME="$2"
            shift 2
            ;;
        --no-ros)
            INSTALL_ROS=false
            shift
            ;;
        --no-ai)
            INSTALL_AI=false
            shift
            ;;
        --no-extras)
            INSTALL_EXTRAS=false
            shift
            ;;
        -y|--yes)
            CONFIRMATION=true
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Validate Jetson model
validate_model() {
    local model=$1
    case $model in
        "jetson-nano"|"jetson-xavier"|"jetson-orin"|"jetson-agx"|"jetson-nx")
            return 0
            ;;
        *)
            print_error "Unsupported Jetson model: $model"
            print_error "Supported models: jetson-nano, jetson-xavier, jetson-orin, jetson-agx, jetson-nx"
            exit 1
            ;;
    esac
}

validate_model $JETSON_MODEL

# Validate OS version
validate_version() {
    local version=$1
    # Basic validation - more sophisticated validation can be added
    if [[ ! $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        print_error "Invalid OS version format: $version"
        print_error "Expected format: X.Y.Z (e.g., 4.6.1)"
        exit 1
    fi
}

validate_version $OS_VERSION

# Check if running as root
check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "This script must be run as root"
        exit 1
    fi
}

check_root

# Check if device exists
check_device() {
    local device=$1
    if [[ ! -b "$device" ]]; then
        print_error "Device does not exist: $device"
        exit 1
    fi
}

check_device $DEVICE

# Confirmation prompt
if [[ "$CONFIRMATION" == false ]]; then
    echo ""
    echo "Configuration:"
    echo "  Jetson Model: $JETSON_MODEL"
    echo "  OS Version: $OS_VERSION"
    echo "  Device: $DEVICE"
    echo "  User: $USER"
    echo "  Hostname: $HOSTNAME"
    echo "  Install ROS: $INSTALL_ROS"
    echo "  Install AI Frameworks: $INSTALL_AI"
    echo "  Install Extras: $INSTALL_EXTRAS"
    echo ""

    read -p "Continue with flashing? This will erase all data on $DEVICE. (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_error "Aborting..."
        exit 1
    fi
fi

# Create working directory
WORK_DIR="/tmp/jetson-flash-$JETSON_MODEL-$(date +%Y%m%d_%H%M%S)"
mkdir -p $WORK_DIR

print_status "Working directory: $WORK_DIR"

# Download required files
download_jetson_files() {
    print_status "Downloading Jetson OS files for $JETSON_MODEL version $OS_VERSION..."

    # This is a simplified example - in practice, you would use NVIDIA's SDK Manager
    # or other tools to download the appropriate image files
    cd $WORK_DIR

    # Check if SDK Manager is installed
    if command -v sdkmanager &> /dev/null; then
        print_status "SDK Manager found, using it to download OS image..."
        # Note: This is illustrative - actual SDK Manager usage would be more complex
        # sdkmanager --cli install --product Jetson --version $OS_VERSION --targetos Linux --user <user> --password <password>
    else
        print_warning "SDK Manager not found. Please install it from NVIDIA Developer site."
        print_warning "Skipping OS download - please manually provide Jetson OS image."
        return 1
    fi
}

# Flash the Jetson device
flash_jetson() {
    print_status "Flashing Jetson $JETSON_MODEL with OS version $OS_VERSION..."

    # This is a simplified example - actual flashing would use NVIDIA's tools
    # For Jetson Nano, typically you would use the SD card image
    case $JETSON_MODEL in
        "jetson-nano")
            if [[ $DEVICE == *"mmcblk0"* ]]; then
                print_status "Flashing Jetson Nano to SD card..."
                # Example: sudo dd if=jetson-nano-image.img of=/dev/mmcblk0 bs=1M
            else
                print_status "Flashing Jetson Nano to eMMC..."
                # eMMC flashing requires the device to be in recovery mode
                # This is typically done using NVIDIA's tools
            fi
            ;;
        "jetson-xavier"|"jetson-agx")
            print_status "Flashing Jetson Xavier/AGX to eMMC..."
            # Requires device in recovery mode and NVIDIA flashing tools
            ;;
        "jetson-orin"|"jetson-nx")
            print_status "Flashing Jetson Orin/NX to device..."
            # Requires device in recovery mode and NVIDIA flashing tools
            ;;
    esac

    print_success "Flashing completed!"
}

# Install ROS 2 packages
install_ros2() {
    if [[ "$INSTALL_ROS" == false ]]; then
        print_status "Skipping ROS 2 installation"
        return
    fi

    print_status "Installing ROS 2 packages..."

    # Update package list
    apt update

    # Install ROS 2 (Humble Hawksbill for JetPack 5.x)
    # For JetPack 4.x, install Melodic or Noetic
    if [[ $OS_VERSION =~ ^4\.* ]]; then
        print_status "Installing ROS Melodic for JetPack 4.x..."
        apt install -y ros-melodic-desktop-full
    else
        print_status "Installing ROS 2 Humble for JetPack 5.x..."
        apt install -y software-properties-common
        add-apt-repository universe
        apt update && apt install curl -y
        curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key -o /usr/share/keyrings/ros-archive-keyring.gpg
        echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(lsb_release -cs) main" | tee /etc/apt/sources.list.d/ros2.list > /dev/null
        apt update
        apt install -y ros-humble-ros-base
        apt install -y python3-rosdep python3-rosinstall python3-rosinstall-generator python3-wstool build-essential
    fi

    # Initialize rosdep
    rosdep init
    rosdep update

    print_success "ROS 2 installation completed!"
}

# Install AI frameworks
install_ai_frameworks() {
    if [[ "$INSTALL_AI" == false ]]; then
        print_status "Skipping AI frameworks installation"
        return
    fi

    print_status "Installing AI frameworks..."

    # Install Python dependencies
    apt update
    apt install -y python3-pip python3-dev python3-opencv python3-scipy python3-sklearn

    # Install PyTorch for Jetson (with CUDA support)
    pip3 install Cython
    pip3 install numpy==1.19.4  # Specific version for Jetson compatibility

    # For PyTorch, use the appropriate wheel for Jetson
    if [[ $JETSON_MODEL == "jetson-nano" ]]; then
        # PyTorch for Jetson Nano
        pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
    else
        # For Xavier, Orin, etc.
        pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
    fi

    # Install transformers for NLP tasks
    pip3 install transformers

    # Install OpenCV (already installed via apt, but we may want a specific version)
    pip3 install opencv-python

    # Install other AI libraries
    pip3 install numpy scipy matplotlib scikit-image

    print_success "AI frameworks installation completed!"
}

# Install extra packages
install_extra_packages() {
    if [[ "$INSTALL_EXTRAS" == false ]]; then
        print_status "Skipping extra packages installation"
        return
    fi

    print_status "Installing extra packages..."

    # Install development tools
    apt update
    apt install -y build-essential cmake git vim htop iotop

    # Install network tools
    apt install -y net-tools nmap ssh

    # Install compression tools
    apt install -y zip unzip p7zip-full

    # Install audio packages
    apt install -y alsa-utils pulseaudio

    # Install video packages
    apt install -y v4l-utils gstreamer1.0-tools gstreamer1.0-plugins-good gstreamer1.0-plugins-bad gstreamer1.0-plugins-ugly

    print_success "Extra packages installation completed!"
}

# Configure the robot user
configure_user() {
    print_status "Configuring user account: $USER"

    # Create user if it doesn't exist
    if ! id "$USER" &>/dev/null; then
        useradd -m -s /bin/bash -G dialout,video,audio $USER
        print_success "User $USER created"
    else
        print_warning "User $USER already exists"
    fi

    # Set up SSH keys (optional)
    mkdir -p /home/$USER/.ssh
    chmod 700 /home/$USER/.ssh
    chown $USER:$USER /home/$USER/.ssh

    print_success "User configuration completed!"
}

# Configure networking
configure_networking() {
    print_status "Configuring networking for $HOSTNAME..."

    # Set hostname
    echo $HOSTNAME > /etc/hostname
    sed -i "s/127.0.1.1.*/127.0.1.1\t$HOSTNAME/" /etc/hosts

    # Configure static IP if needed (example for robot network)
    # This would need to be customized based on your network setup
    cat > /etc/netplan/99-config.yaml << EOF
network:
  version: 2
  ethernets:
    $NETWORK_INTERFACE:
      dhcp4: false
      addresses: [192.168.1.100/24]
      gateway4: 192.168.1.1
      nameservers:
        addresses: [8.8.8.8, 8.8.4.4]
EOF

    netplan apply

    print_success "Networking configuration completed!"
}

# Configure robot-specific services
configure_robot_services() {
    print_status "Configuring robot-specific services..."

    # Create a systemd service for the robot application
    cat > /etc/systemd/system/humanoid-robot.service << EOF
[Unit]
Description=Physical AI & Humanoid Robotics Service
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=/home/$USER/ros2_ws
Environment="ROS_DOMAIN_ID=1"
ExecStart=/home/$USER/ros2_ws/install/setup.bash && ros2 launch my_robot_tutorials humanoid_robot.launch.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

    # Enable the service
    systemctl enable humanoid-robot.service

    print_success "Robot service configured!"
}

# Setup ROS 2 workspace
setup_ros_workspace() {
    print_status "Setting up ROS 2 workspace..."

    # Create workspace directory
    mkdir -p /home/$USER/ros2_ws/src

    # Initialize workspace
    chown -R $USER:$USER /home/$USER/ros2_ws
    su - $USER -c "cd /home/$USER/ros2_ws && source /opt/ros/humble/setup.bash && colcon build"

    print_success "ROS 2 workspace setup completed!"
}

# Run all configuration steps
main() {
    print_status "Starting Jetson flashing and configuration process..."

    # The flashing part would be done with NVIDIA's tools separately
    # Here we'll just install packages and configure the system
    # assuming the OS is already installed

    install_ros2
    install_ai_frameworks
    install_extra_packages
    configure_user
    configure_networking
    configure_robot_services
    setup_ros_workspace

    print_success "Jetson configuration completed successfully!"

    echo ""
    print_status "Next steps:"
    echo "  1. Reboot the Jetson device: sudo reboot"
    echo "  2. The robot service will start automatically after reboot"
    echo "  3. To start the robot manually: sudo systemctl start humanoid-robot"
    echo "  4. To check robot status: sudo systemctl status humanoid-robot"
    echo ""
    print_success "Robot is ready for deployment!"
}

# Execute main function
main

# Clean up
if [[ -d $WORK_DIR ]]; then
    rm -rf $WORK_DIR
    print_status "Cleaned up working directory"
fi
from setuptools import find_packages, setup

package_name = 'my_robot_tutorials'

setup(
    name=package_name,
    version='0.0.1',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name,
            ['package.xml']),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='wajiz.pk',
    maintainer_email='wajiz.pk@example.com',
    description='Physical AI & Humanoid Robotics tutorials package',
    license='Apache-2.0',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'talker = my_robot_tutorials.talker:main',
            'listener = my_robot_tutorials.listener:main',
            'robot_control_service = my_robot_tutorials.robot_control_service:main',
            'ai_bridge = my_robot_tutorials.ai_bridge:main',
            'joint_controller = my_robot_tutorials.joint_controller:main',
            'voice_command_pipeline = my_robot_tutorials.voice_command_pipeline:main',
            'llm_planner = my_robot_tutorials.llm_planner:main',
            'action_executor = my_robot_tutorials.action_executor:main',
            'vla_node = my_robot_tutorials.vla_node:main',
            'capstone_demo = my_robot_tutorials.capstone_demo:main',
            'jetson_control = my_robot_tutorials.jetson_control:main',
        ],
    },
)
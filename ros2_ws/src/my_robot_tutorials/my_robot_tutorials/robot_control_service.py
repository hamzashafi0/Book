from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node


class RobotControlService(Node):
    def __init__(self):
        super().__init__('robot_control_service')
        self.srv = self.create_service(
            AddTwoInts,
            'robot_control_service',
            self.add_two_ints_callback
        )

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Returning {response.sum}')
        return response


def main(args=None):
    rclpy.init(args=args)
    robot_control_service = RobotControlService()
    rclpy.spin(robot_control_service)
    robot_control_service.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
#!/usr/bin/env python3

"""
Voice Command Pipeline

This module implements a complete voice command pipeline for humanoid robots,
integrating speech-to-text (Whisper), language processing (LLM), and action execution.
"""

import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from sensor_msgs.msg import Image, AudioData
from geometry_msgs.msg import Twist
from audio_common_msgs.msg import AudioData as AudioDataMsg
import whisper
import numpy as np
import threading
import queue
import time
import re
from transformers import pipeline
import openai
import torch


class VoiceCommandPipeline(Node):
    """
    Complete voice command pipeline: Speech → Text → Planning → Action
    """
    def __init__(self):
        super().__init__('voice_command_pipeline')

        # Parameters
        self.declare_parameter('whisper_model', 'base')
        self.declare_parameter('use_gpu', True)
        self.declare_parameter('sample_rate', 16000)
        self.declare_parameter('buffer_duration', 2.0)
        self.declare_parameter('command_timeout', 5.0)

        # Get parameters
        self.whisper_model = self.get_parameter('whisper_model').value
        self.use_gpu = self.get_parameter('use_gpu').value
        self.sample_rate = self.get_parameter('sample_rate').value
        self.buffer_duration = self.get_parameter('buffer_duration').value
        self.command_timeout = self.get_parameter('command_timeout').value

        # Initialize Whisper model
        self.get_logger().info(f'Loading Whisper model: {self.whisper_model}')
        device = "cuda" if (torch.cuda.is_available() and self.use_gpu) else "cpu"
        self.whisper_model_instance = whisper.load_model(self.whisper_model, device=device)

        # Initialize LLM for command interpretation
        self.get_logger().info('Initializing LLM for command interpretation')
        self.llm_pipeline = pipeline(
            "text-classification",
            model="microsoft/DialoGPT-medium",  # This is a placeholder - in real use, you'd use a more appropriate model
            device=0 if device == "cuda" else -1
        )

        # Publishers
        self.command_publisher = self.create_publisher(String, 'robot_commands', 10)
        self.text_publisher = self.create_publisher(String, 'recognized_text', 10)
        self.action_publisher = self.create_publisher(Twist, 'cmd_vel', 10)

        # Subscribers
        self.audio_subscriber = self.create_subscription(
            AudioDataMsg,
            'audio_raw',
            self.audio_callback,
            10
        )

        # Processing queues
        self.audio_queue = queue.Queue()
        self.text_queue = queue.Queue()

        # Processing threads
        self.audio_thread = threading.Thread(target=self.process_audio_queue)
        self.text_thread = threading.Thread(target=self.process_text_queue)

        # Start processing threads
        self.audio_thread.daemon = True
        self.text_thread.daemon = True
        self.audio_thread.start()
        self.text_thread.start()

        self.get_logger().info('Voice command pipeline initialized')

    def audio_callback(self, msg):
        """
        Callback to receive audio data and add to processing queue.
        """
        try:
            # Convert audio data to numpy array
            audio_array = np.frombuffer(bytes(msg.data), dtype=np.int16)
            audio_float = audio_array.astype(np.float32) / 32768.0

            # Add to audio processing queue
            self.audio_queue.put(audio_float)

        except Exception as e:
            self.get_logger().error(f'Error processing audio: {e}')

    def process_audio_queue(self):
        """
        Process audio data from queue using Whisper.
        """
        while rclpy.ok():
            try:
                # Get audio data from queue (with timeout)
                audio_data = self.audio_queue.get(timeout=1.0)

                # Transcribe audio using Whisper
                recognized_text = self.transcribe_audio(audio_data)

                if recognized_text.strip():
                    # Publish recognized text
                    text_msg = String()
                    text_msg.data = recognized_text
                    self.text_publisher.publish(text_msg)

                    # Add to text processing queue
                    self.text_queue.put(recognized_text)

                    self.get_logger().info(f'Recognized: {recognized_text}')

                self.audio_queue.task_done()

            except queue.Empty:
                continue  # No audio data, continue loop
            except Exception as e:
                self.get_logger().error(f'Error in audio processing: {e}')

    def transcribe_audio(self, audio_data):
        """
        Transcribe audio using Whisper model.
        """
        try:
            # Transcribe using Whisper
            result = self.whisper_model_instance.transcribe(
                audio_data,
                language='en',  # Set to appropriate language
                task='transcribe'
            )

            return result['text'].strip()

        except Exception as e:
            self.get_logger().error(f'Whisper transcription error: {e}')
            return ""

    def process_text_queue(self):
        """
        Process text commands and convert to robot actions.
        """
        while rclpy.ok():
            try:
                # Get text from queue (with timeout)
                text = self.text_queue.get(timeout=1.0)

                # Interpret command using LLM
                action = self.interpret_command(text)

                if action:
                    # Execute action
                    self.execute_action(action, text)

                self.text_queue.task_done()

            except queue.Empty:
                continue  # No text data, continue loop
            except Exception as e:
                self.get_logger().error(f'Error in text processing: {e}')

    def interpret_command(self, text):
        """
        Interpret the recognized text and convert to robot action.
        """
        try:
            # Normalize the text
            text_lower = text.lower().strip()

            # Define command patterns
            command_patterns = {
                'move_forward': [
                    r'move forward', r'go forward', r'walk forward', r'go ahead',
                    r'forward', r'go straight', r'keep going'
                ],
                'move_backward': [
                    r'move backward', r'go backward', r'back up', r'go back',
                    r'backward', r'back away'
                ],
                'turn_left': [
                    r'turn left', r'go left', r'rotate left', r'left turn',
                    r'pivot left', r'left'
                ],
                'turn_right': [
                    r'turn right', r'go right', r'rotate right', r'right turn',
                    r'pivot right', r'right'
                ],
                'stop': [
                    r'stop', r'hold', r'freeze', r'wait', r'pause', r'halt'
                ],
                'wave': [
                    r'wave', r'waving', r'hello', r'greet', r'wave hello',
                    r'say hello', r'hello there'
                ],
                'dance': [
                    r'dance', r'dancing', r'boogie', r'move', r'groove',
                    r'party', r'do a dance'
                ],
                'follow': [
                    r'follow me', r'follow', r'come with me', r'follow me now',
                    r'come after me'
                ],
                'sit': [
                    r'sit down', r'sit', r'be seated', r'have a seat'
                ],
                'stand': [
                    r'stand up', r'stand', r'get up', r'rise', r'up'
                ]
            }

            # Check for command patterns
            for action, patterns in command_patterns.items():
                for pattern in patterns:
                    if re.search(pattern, text_lower):
                        return action

            # If no specific pattern matched, try LLM interpretation
            return self.llm_interpret_command(text)

        except Exception as e:
            self.get_logger().error(f'Error interpreting command: {e}')
            return None

    def llm_interpret_command(self, text):
        """
        Use LLM to interpret complex commands.
        """
        try:
            # This is a simplified approach - in practice, you'd use a more sophisticated method
            # For now, we'll just return a generic action if the text contains certain keywords

            text_lower = text.lower()

            if 'move' in text_lower or 'go' in text_lower:
                if 'forward' in text_lower or 'straight' in text_lower:
                    return 'move_forward'
                elif 'backward' in text_lower or 'back' in text_lower:
                    return 'move_backward'
                elif 'left' in text_lower:
                    return 'turn_left'
                elif 'right' in text_lower:
                    return 'turn_right'
            elif 'stop' in text_lower or 'wait' in text_lower:
                return 'stop'
            elif 'wave' in text_lower or 'hello' in text_lower:
                return 'wave'
            elif 'dance' in text_lower or 'move' in text_lower and 'around' in text_lower:
                return 'dance'

            return 'unknown'

        except Exception as e:
            self.get_logger().error(f'Error in LLM command interpretation: {e}')
            return 'unknown'

    def execute_action(self, action, original_text):
        """
        Execute the interpreted action on the robot.
        """
        self.get_logger().info(f'Executing action: {action} for command: {original_text}')

        # Create command message
        cmd_msg = String()
        cmd_msg.data = f'{action}:{original_text}'
        self.command_publisher.publish(cmd_msg)

        # Execute specific actions
        if action == 'move_forward':
            self.move_forward()
        elif action == 'move_backward':
            self.move_backward()
        elif action == 'turn_left':
            self.turn_left()
        elif action == 'turn_right':
            self.turn_right()
        elif action == 'stop':
            self.stop()
        elif action == 'wave':
            self.wave()
        elif action == 'dance':
            self.dance()
        elif action == 'follow':
            self.follow()
        elif action == 'sit':
            self.sit()
        elif action == 'stand':
            self.stand()
        else:
            self.get_logger().warn(f'Unknown action: {action}')

    def move_forward(self):
        """
        Move robot forward.
        """
        twist = Twist()
        twist.linear.x = 0.5  # Forward speed
        twist.angular.z = 0.0
        self.action_publisher.publish(twist)
        self.get_logger().info('Moving forward')

    def move_backward(self):
        """
        Move robot backward.
        """
        twist = Twist()
        twist.linear.x = -0.5  # Backward speed
        twist.angular.z = 0.0
        self.action_publisher.publish(twist)
        self.get_logger().info('Moving backward')

    def turn_left(self):
        """
        Turn robot left.
        """
        twist = Twist()
        twist.linear.x = 0.0
        twist.angular.z = 0.5  # Left turn
        self.action_publisher.publish(twist)
        self.get_logger().info('Turning left')

    def turn_right(self):
        """
        Turn robot right.
        """
        twist = Twist()
        twist.linear.x = 0.0
        twist.angular.z = -0.5  # Right turn
        self.action_publisher.publish(twist)
        self.get_logger().info('Turning right')

    def stop(self):
        """
        Stop robot movement.
        """
        twist = Twist()
        twist.linear.x = 0.0
        twist.angular.z = 0.0
        self.action_publisher.publish(twist)
        self.get_logger().info('Stopping')

    def wave(self):
        """
        Perform waving motion (simplified - would require joint control).
        """
        # In a real implementation, this would control the robot's arm joints
        self.get_logger().info('Waving')

    def dance(self):
        """
        Perform simple dance movements.
        """
        # In a real implementation, this would sequence multiple movements
        self.get_logger().info('Dancing')

    def follow(self):
        """
        Start following behavior.
        """
        # In a real implementation, this would activate following mode
        self.get_logger().info('Following')

    def sit(self):
        """
        Sit down (if robot supports this).
        """
        # In a real implementation, this would control joints to sit position
        self.get_logger().info('Sitting down')

    def stand(self):
        """
        Stand up (if robot supports this).
        """
        # In a real implementation, this would control joints to standing position
        self.get_logger().info('Standing up')


def main(args=None):
    rclpy.init(args=args)

    voice_pipeline = VoiceCommandPipeline()

    try:
        rclpy.spin(voice_pipeline)
    except KeyboardInterrupt:
        voice_pipeline.get_logger().info('Shutting down voice command pipeline...')
    finally:
        voice_pipeline.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
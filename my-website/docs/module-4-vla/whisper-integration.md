# Whisper Integration

## Introduction

Whisper is OpenAI's robust speech recognition model that can transcribe speech in multiple languages. In the context of Vision-Language-Action (VLA) systems for humanoid robots, Whisper serves as the speech-to-text component that converts human voice commands into text that can be processed by language models and converted into robot actions.

This module covers integrating Whisper with ROS 2 for real-time voice command processing in humanoid robotics applications.

## Understanding Whisper

### What is Whisper?
Whisper is a general-purpose speech recognition model trained on a large dataset of diverse audio. It can:
- Transcribe speech in multiple languages
- Perform speech translation
- Detect the language spoken
- Generate word-level timing information
- Handle various accents and background noise

### Whisper Model Variants
Whisper comes in different sizes with trade-offs between accuracy and speed:

- **tiny**: Fastest, least accurate (75M parameters)
- **base**: Good balance (145M parameters)
- **small**: Better quality (440M parameters)
- **medium**: High quality (769M parameters)
- **large**: Highest quality, slowest (1550M parameters)

### Architecture
Whisper uses a Transformer-based architecture with:
- An encoder that processes audio spectrograms
- A decoder that generates text tokens
- Attention mechanisms for handling long sequences
- Multilingual capabilities built-in

## Setting Up Whisper for Robotics

### Installation
Install Whisper and its dependencies:

```bash
# Install Whisper
pip install openai-whisper

# Install additional dependencies for audio processing
pip install pyaudio soundfile librosa

# For ROS 2 integration
pip install rclpy std_msgs sensor_msgs
```

### System Requirements
- **CPU**: Multi-core processor (for CPU inference)
- **GPU**: NVIDIA GPU with CUDA (for faster inference)
- **RAM**: 8GB+ for smaller models, 16GB+ for larger models
- **Storage**: 1-5GB for model files (depending on model size)

### Model Download
Whisper models are automatically downloaded when first used, but you can pre-download them:

```python
import whisper

# Download models in advance
model = whisper.load_model("base")  # Downloads and caches the base model
model = whisper.load_model("large")  # Downloads and caches the large model
```

## Whisper Integration with ROS 2

### Audio Data Flow
In a ROS 2 robotics system, audio data typically flows as follows:

```
Microphone → Audio Capture Node → Audio Processing → Whisper STT → Text Output → LLM → Action Planning → Robot Control
```

### Message Types
For audio integration with ROS 2, you can use:
- `sensor_msgs/msg/CompressedImage` (for audio data)
- Custom message types for audio chunks
- Raw audio data in byte arrays

### Example Message Definition
```bash
# Create a custom message for audio data
# msg/AudioData.msg
uint8[] audio_data
string encoding
uint32 sample_rate
uint32 channels
builtin_interfaces/Time timestamp
```

## Real-Time Voice Command Processing

### Audio Capture Node
First, we need a node to capture audio from the microphone:

```python
import rclpy
from rclpy.node import Node
import pyaudio
import numpy as np
from std_msgs.msg import String
from audio_common_msgs.msg import AudioData
import threading
import queue

class AudioCaptureNode(Node):
    def __init__(self):
        super().__init__('audio_capture_node')

        # Audio parameters
        self.rate = 16000  # Sample rate
        self.chunk = 1024  # Buffer size
        self.format = pyaudio.paInt16
        self.channels = 1

        # Publisher for audio data
        self.audio_publisher = self.create_publisher(AudioData, 'audio_raw', 10)

        # Initialize PyAudio
        self.audio = pyaudio.PyAudio()

        # Start audio capture in a separate thread
        self.audio_thread = threading.Thread(target=self.capture_audio)
        self.audio_thread.daemon = True
        self.audio_thread.start()

        self.get_logger().info('Audio capture node initialized')

    def capture_audio(self):
        """Capture audio from microphone and publish to ROS topic"""
        stream = self.audio.open(
            format=self.format,
            channels=self.channels,
            rate=self.rate,
            input=True,
            frames_per_buffer=self.chunk
        )

        while rclpy.ok():
            try:
                # Read audio data
                data = stream.read(self.chunk, exception_on_overflow=False)

                # Create and publish audio message
                msg = AudioData()
                msg.data = list(data)  # Convert bytes to list of integers
                msg.format = 'int16'
                msg.rate = self.rate
                msg.channels = self.channels
                msg.header.stamp = self.get_clock().now().to_msg()

                self.audio_publisher.publish(msg)

            except Exception as e:
                self.get_logger().error(f'Audio capture error: {e}')

        stream.stop_stream()
        stream.close()
```

### Whisper STT Node
Next, create a node that processes audio data using Whisper:

```python
import rclpy
from rclpy.node import Node
import whisper
import numpy as np
import io
import soundfile as sf
from audio_common_msgs.msg import AudioData
from std_msgs.msg import String
import tempfile
import threading

class WhisperSTTNode(Node):
    def __init__(self):
        super().__init__('whisper_stt_node')

        # Load Whisper model
        self.model_size = self.declare_parameter('model_size', 'base').value
        self.get_logger().info(f'Loading Whisper model: {self.model_size}')
        self.model = whisper.load_model(self.model_size)

        # Subscribers
        self.audio_subscriber = self.create_subscription(
            AudioData,
            'audio_raw',
            self.audio_callback,
            10
        )

        # Publishers
        self.text_publisher = self.create_publisher(String, 'recognized_text', 10)
        self.interim_text_publisher = self.create_publisher(String, 'interim_text', 10)

        # Processing queue to handle audio data
        self.audio_queue = queue.Queue()
        self.processing_thread = threading.Thread(target=self.process_audio_queue)
        self.processing_thread.daemon = True
        self.processing_thread.start()

        self.get_logger().info('Whisper STT node initialized')

    def audio_callback(self, msg):
        """Callback to receive audio data and add to processing queue"""
        try:
            # Convert audio data back to numpy array
            audio_array = np.frombuffer(bytes(msg.data), dtype=np.int16)

            # Add to processing queue
            self.audio_queue.put(audio_array)

        except Exception as e:
            self.get_logger().error(f'Error processing audio: {e}')

    def process_audio_queue(self):
        """Process audio data from queue using Whisper"""
        while rclpy.ok():
            try:
                # Get audio data from queue (with timeout)
                audio_data = self.audio_queue.get(timeout=1.0)

                # Process with Whisper
                recognized_text = self.transcribe_audio(audio_data)

                if recognized_text.strip():  # Only publish non-empty text
                    text_msg = String()
                    text_msg.data = recognized_text
                    self.text_publisher.publish(text_msg)
                    self.get_logger().info(f'Recognized: {recognized_text}')

                self.audio_queue.task_done()

            except queue.Empty:
                continue  # No audio data, continue loop
            except Exception as e:
                self.get_logger().error(f'Error in audio processing thread: {e}')

    def transcribe_audio(self, audio_data):
        """Transcribe audio using Whisper model"""
        try:
            # Convert int16 to float32 (Whisper expects float32 in range [-1, 1])
            audio_float = audio_data.astype(np.float32) / 32768.0

            # Transcribe using Whisper
            result = self.model.transcribe(
                audio_float,
                language='en',  # Set to appropriate language
                task='transcribe'
            )

            return result['text'].strip()

        except Exception as e:
            self.get_logger().error(f'Whisper transcription error: {e}')
            return ""

def main(args=None):
    rclpy.init(args=args)

    stt_node = WhisperSTTNode()

    try:
        rclpy.spin(stt_node)
    except KeyboardInterrupt:
        stt_node.get_logger().info('Shutting down Whisper STT node...')
    finally:
        stt_node.destroy_node()
        rclpy.shutdown()
```

## Optimizing Whisper for Real-Time Performance

### Model Selection
Choose the appropriate model size based on your requirements:

```python
# For real-time applications, consider smaller models
MODEL_CONFIGS = {
    'real_time': {
        'model_size': 'tiny',
        'sample_rate': 16000,
        'buffer_size': 1024
    },
    'balanced': {
        'model_size': 'base',
        'sample_rate': 16000,
        'buffer_size': 2048
    },
    'accuracy': {
        'model_size': 'large',
        'sample_rate': 16000,
        'buffer_size': 4096
    }
}
```

### Audio Buffering Strategy
Implement smart buffering to balance responsiveness and accuracy:

```python
class OptimizedAudioBuffer:
    def __init__(self, target_duration=2.0, sample_rate=16000):
        self.target_duration = target_duration  # seconds
        self.sample_rate = sample_rate
        self.target_samples = int(target_duration * sample_rate)
        self.buffer = np.array([], dtype=np.int16)

    def add_audio_chunk(self, chunk):
        """Add audio chunk to buffer"""
        self.buffer = np.concatenate([self.buffer, chunk])

        # If buffer is large enough, return and reset
        if len(self.buffer) >= self.target_samples:
            result = self.buffer[:self.target_samples].copy()
            self.buffer = self.buffer[self.target_samples:]  # Keep remainder
            return result

        return None  # Not enough data yet
```

### GPU Acceleration
Enable GPU acceleration for faster processing:

```python
import torch

def setup_whisper_with_gpu():
    """Setup Whisper with GPU acceleration if available"""
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Using device: {device}")

    model = whisper.load_model("base", device=device)
    return model
```

## Handling Different Languages

Whisper supports multiple languages. For multilingual applications:

```python
class MultilingualWhisperNode(Node):
    def __init__(self):
        super().__init__('multilingual_whisper_node')

        # Supported languages
        self.supported_languages = ['en', 'es', 'fr', 'de', 'it', 'ja', 'ko', 'zh']

        # Auto-detect language or use specified language
        self.auto_detect = self.declare_parameter('auto_detect_language', True).value
        self.default_language = self.declare_parameter('default_language', 'en').value

        # Load model
        self.model = whisper.load_model('base')

    def transcribe_with_language_detection(self, audio_data):
        """Transcribe audio with automatic language detection"""
        if self.auto_detect:
            # First, detect language
            language_result = self.model.transcribe(
                audio_data,
                task='transcribe',
                language=None  # Auto-detect
            )
            detected_language = language_result['language']
            self.get_logger().info(f'Detected language: {detected_language}')

            # Then transcribe with detected language
            result = self.model.transcribe(
                audio_data,
                task='transcribe',
                language=detected_language
            )
        else:
            # Use default language
            result = self.model.transcribe(
                audio_data,
                task='transcribe',
                language=self.default_language
            )

        return result['text'].strip(), result.get('language', 'unknown')
```

## Integration with Robot Control

### Voice Command Processing Pipeline
Here's how to integrate Whisper with robot control:

```python
class VoiceCommandProcessor(Node):
    def __init__(self):
        super().__init__('voice_command_processor')

        # Subscribe to Whisper output
        self.text_subscriber = self.create_subscription(
            String,
            'recognized_text',
            self.text_callback,
            10
        )

        # Publisher for commands to robot
        self.command_publisher = self.create_publisher(String, 'robot_commands', 10)

        # Command patterns
        self.command_patterns = {
            'move_forward': ['forward', 'go forward', 'move forward', 'walk forward'],
            'move_backward': ['backward', 'go backward', 'move backward', 'walk backward'],
            'turn_left': ['turn left', 'left', 'rotate left'],
            'turn_right': ['turn right', 'right', 'rotate right'],
            'stop': ['stop', 'halt', 'stand', 'freeze'],
            'wave': ['wave', 'waving', 'hello', 'greet'],
            'dance': ['dance', 'dancing', 'boogie', 'move']
        }

        self.get_logger().info('Voice command processor initialized')

    def text_callback(self, msg):
        """Process recognized text and generate robot commands"""
        text = msg.data.lower().strip()
        self.get_logger().info(f'Received voice command: {text}')

        # Match command patterns
        for command, patterns in self.command_patterns.items():
            for pattern in patterns:
                if pattern in text:
                    self.publish_robot_command(command)
                    return

        # If no pattern matched, publish as unknown command
        self.publish_robot_command(f'unknown:{text}')

    def publish_robot_command(self, command):
        """Publish command to robot control system"""
        cmd_msg = String()
        cmd_msg.data = command
        self.command_publisher.publish(cmd_msg)
        self.get_logger().info(f'Published robot command: {command}')
```

## Performance Considerations

### Latency Optimization
To minimize latency in voice processing:

1. **Smaller Models**: Use 'tiny' or 'base' models for real-time applications
2. **Optimal Buffer Size**: Balance between responsiveness and accuracy
3. **Threading**: Use separate threads for audio capture and processing
4. **Preprocessing**: Reduce audio data before sending to Whisper

### Memory Management
```python
def clear_gpu_memory():
    """Clear GPU memory cache"""
    import torch
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
```

### Error Handling
Implement robust error handling:

```python
def safe_transcribe(self, audio_data):
    """Safely transcribe audio with error handling"""
    try:
        # Validate input
        if len(audio_data) == 0:
            return ""

        # Transcribe
        result = self.model.transcribe(audio_data, language='en')
        return result['text'].strip()

    except Exception as e:
        self.get_logger().error(f'Transcription error: {e}')
        return ""  # Return empty string on error
```

## Testing and Validation

### Unit Testing
```python
import unittest
from unittest.mock import Mock, patch

class TestWhisperIntegration(unittest.TestCase):
    def setUp(self):
        self.node = WhisperSTTNode()

    @patch('whisper.load_model')
    def test_audio_transcription(self, mock_load_model):
        # Mock the model
        mock_model = Mock()
        mock_model.transcribe.return_value = {'text': 'Hello world'}
        mock_load_model.return_value = mock_model

        # Test audio transcription
        audio_data = np.random.randint(-32768, 32767, size=16000, dtype=np.int16)
        result = self.node.transcribe_audio(audio_data)

        self.assertEqual(result, 'Hello world')
```

## Troubleshooting

### Common Issues
1. **High Latency**: Use smaller models or optimize buffer sizes
2. **Memory Issues**: Clear GPU cache or use CPU-only processing
3. **Poor Accuracy**: Check audio quality and consider preprocessing
4. **Model Loading**: Ensure sufficient storage and network for model download

### Debugging Tips
1. Monitor CPU/GPU usage during processing
2. Check audio input quality and volume levels
3. Verify ROS 2 message rates and queue sizes
4. Test with pre-recorded audio samples for consistency

## Next Steps

After completing this module, you should be able to:
- Set up Whisper for speech-to-text in robotics applications
- Integrate Whisper with ROS 2 message passing
- Optimize Whisper performance for real-time applications
- Handle multiple languages and audio conditions
- Integrate voice commands with robot control systems
- Troubleshoot common Whisper integration issues
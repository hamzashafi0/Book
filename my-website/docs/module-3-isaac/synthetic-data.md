# Synthetic Data Generation

## Introduction

Synthetic data generation is a critical component in modern robotics and AI development. By creating artificial data that mimics real-world scenarios, we can train perception systems without the time and cost constraints of collecting real data. Isaac Sim provides powerful tools for generating diverse, labeled synthetic data that can significantly improve the performance of AI models in robotics applications.

This module covers the principles and practices of synthetic data generation for robotics, focusing on Isaac Sim's capabilities.

## Understanding Synthetic Data

### What is Synthetic Data?
Synthetic data is artificially generated data that mimics the characteristics of real-world data. In robotics, this typically includes:

- **Visual data**: Images, depth maps, point clouds
- **Sensor data**: LiDAR scans, IMU readings, force/torque measurements
- **Environmental data**: Physics interactions, lighting conditions, material properties
- **Semantic data**: Object labels, segmentation masks, bounding boxes

### Benefits of Synthetic Data

1. **Cost Efficiency**: No need to collect real data, which can be expensive and time-consuming
2. **Safety**: Test dangerous scenarios without risk to hardware or humans
3. **Control**: Precise control over environmental conditions and parameters
4. **Scalability**: Generate unlimited data with diverse scenarios
5. **Annotation**: Automatic ground truth generation without manual labeling
6. **Repeatability**: Exactly reproduce scenarios for testing

### Limitations and Challenges

1. **Reality Gap**: Differences between synthetic and real data can affect model performance
2. **Computational Cost**: Generating high-quality synthetic data requires significant computational resources
3. **Domain Knowledge**: Requires understanding of the target domain to create realistic data
4. **Validation**: Need to validate that synthetic data adequately represents real scenarios

## Types of Synthetic Data for Robotics

### Visual Data
- **RGB Images**: Photorealistic camera images with various lighting conditions
- **Depth Maps**: Accurate depth information for 3D reconstruction and navigation
- **Semantic Segmentation**: Pixel-level labeling of objects and surfaces
- **Instance Segmentation**: Object instance identification and separation
- **Normal Maps**: Surface orientation information for material analysis
- **Albedo Maps**: Material color information without lighting effects

### Sensor Data
- **LiDAR Point Clouds**: 3D spatial information similar to real LiDAR sensors
- **IMU Data**: Acceleration, angular velocity, and magnetic field measurements
- **Force/Torque**: Measurements from robot joints and end-effectors
- **GPS/Localization**: Position and orientation data (simulated)
- **Sonar/Radar**: Alternative sensing modalities for specific applications

### Physics Data
- **Collision Information**: Contact points and forces during interactions
- **Dynamics Data**: Joint torques, velocities, and accelerations
- **Friction Properties**: Surface interaction characteristics
- **Material Properties**: Physical characteristics of objects and surfaces

## Isaac Sim Synthetic Data Capabilities

### Rendering Engine
Isaac Sim uses NVIDIA's RTX-accelerated rendering engine to generate photorealistic images:

- **Physically-Based Rendering**: Accurate light simulation
- **Global Illumination**: Realistic lighting with shadows and reflections
- **Realistic Materials**: PBR materials with proper properties
- **Multiple Camera Views**: Stereo, fisheye, and custom camera configurations

### Sensor Simulation
Accurate simulation of various sensors:

- **Cameras**: RGB, depth, stereo, and thermal cameras
- **LiDAR**: 2D and 3D LiDAR simulation with realistic noise models
- **IMU**: Accelerometer and gyroscope simulation
- **Force/Torque**: Joint and end-effector force sensing
- **GPS**: Position and orientation sensors

### Automatic Annotation
Isaac Sim provides automatic ground truth annotation:

- **Semantic Segmentation**: Automatic pixel-level object labeling
- **Instance Segmentation**: Individual object instance identification
- **Bounding Boxes**: 2D and 3D bounding box generation
- **Keypoint Detection**: Joint and landmark identification
- **Pose Estimation**: Object and robot pose information
- **Optical Flow**: Motion vector information between frames

## Domain Randomization

### Concept
Domain randomization is a technique that introduces random variations in the simulation environment to make models more robust to real-world variations.

### Parameters to Randomize

#### Visual Parameters
- **Lighting**: Position, intensity, and color of light sources
- **Materials**: Color, texture, and reflectance properties
- **Camera**: Position, orientation, and intrinsic parameters
- **Weather**: Fog, rain, snow, and atmospheric effects
- **Occlusion**: Objects blocking the view of target objects

#### Physical Parameters
- **Friction**: Surface friction coefficients
- **Mass**: Object masses and inertial properties
- **Dynamics**: Joint friction, damping, and actuator properties
- **Noise**: Sensor noise and actuator variability

### Implementation Example
```python
import omni
from omni.isaac.core.utils.prims import get_prim_at_path
import random

def randomize_environment():
    # Randomize lighting
    light_prim = get_prim_at_path("/World/Light")
    intensity = random.uniform(500, 1500)
    light_prim.GetAttribute("inputs:intensity").Set(intensity)

    color = (random.uniform(0.8, 1.0), random.uniform(0.8, 1.0), random.uniform(0.8, 1.0))
    light_prim.GetAttribute("inputs:color").Set(color)

    # Randomize materials
    for i in range(5):  # Randomize 5 objects
        material_prim = get_prim_at_path(f"/World/Looks/material_{i}")
        if material_prim:
            color = (random.random(), random.random(), random.random())
            material_prim.GetAttribute("inputs:diffuse_color_constant").Set(color)

    # Randomize camera position
    camera_prim = get_prim_at_path("/World/Camera")
    if camera_prim:
        x = random.uniform(-1.0, 1.0)
        y = random.uniform(-1.0, 1.0)
        z = random.uniform(1.0, 2.0)
        camera_prim.GetAttribute("xformOp:translate").Set((x, y, z))

def randomize_object_properties():
    # Randomize object properties like size, position, and material
    for i in range(10):  # Randomize 10 objects
        object_prim = get_prim_at_path(f"/World/Object_{i}")
        if object_prim:
            # Randomize position
            x = random.uniform(-2.0, 2.0)
            y = random.uniform(-2.0, 2.0)
            z = random.uniform(0.1, 1.0)
            object_prim.GetAttribute("xformOp:translate").Set((x, y, z))

            # Randomize scale
            scale = random.uniform(0.5, 1.5)
            object_prim.GetAttribute("xformOp:scale").Set((scale, scale, scale))
```

## Data Generation Pipelines

### Basic Data Generation Workflow
```python
import omni
from omni.isaac.core import World
from omni.isaac.sensor import Camera
import numpy as np
import cv2
import os

def generate_synthetic_dataset(output_dir, num_samples=1000):
    # Initialize world
    world = World(stage_units_in_meters=1.0)

    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    rgb_dir = os.path.join(output_dir, "rgb")
    depth_dir = os.path.join(output_dir, "depth")
    semantic_dir = os.path.join(output_dir, "semantic")
    os.makedirs(rgb_dir, exist_ok=True)
    os.makedirs(depth_dir, exist_ok=True)
    os.makedirs(semantic_dir, exist_ok=True)

    # Configure camera
    camera = Camera(
        prim_path="/World/Camera",
        frequency=30,
        resolution=(640, 480)
    )

    # Enable data collection
    camera.add_data_listener(
        binding_name="rgb",
        data_type="rgb",
        enabled=True
    )

    camera.add_data_listener(
        binding_name="depth",
        data_type="depth",
        enabled=True
    )

    camera.add_data_listener(
        binding_name="semantic",
        data_type="semantic_segmentation",
        enabled=True
    )

    # Generate data samples
    for i in range(num_samples):
        # Randomize environment
        randomize_environment()
        randomize_object_properties()

        # Step simulation
        world.step(render=True)

        # Collect data
        rgb_data = camera.get_rgb_data()
        depth_data = camera.get_depth_data()
        semantic_data = camera.get_semantic_segmentation_data()

        # Save data
        cv2.imwrite(f"{rgb_dir}/rgb_{i:06d}.png", cv2.cvtColor(rgb_data, cv2.COLOR_RGB2BGR))
        np.save(f"{depth_dir}/depth_{i:06d}.npy", depth_data)
        cv2.imwrite(f"{semantic_dir}/semantic_{i:06d}.png", semantic_data.astype(np.uint16))

        print(f"Generated sample {i+1}/{num_samples}")

    print(f"Dataset generation complete. Output saved to: {output_dir}")
```

### Advanced Data Generation
```python
def generate_advanced_dataset(output_dir, scenarios, variations_per_scenario=100):
    """
    Generate dataset with multiple scenarios and variations
    """
    # Initialize world
    world = World(stage_units_in_meters=1.0)

    # Create scenario-specific directories
    for scenario_name in scenarios.keys():
        scenario_dir = os.path.join(output_dir, scenario_name)
        os.makedirs(scenario_dir, exist_ok=True)

        # Load scenario
        load_scenario(scenarios[scenario_name])

        # Generate variations for this scenario
        for var_idx in range(variations_per_scenario):
            # Apply random variations within scenario constraints
            apply_scenario_variation(scenario_name)

            # Step simulation and collect data
            world.step(render=True)

            # Save variation data
            save_variation_data(scenario_dir, var_idx)
```

## Quality Assurance for Synthetic Data

### Data Quality Metrics
1. **Visual Quality**: Ensure images are realistic and free from artifacts
2. **Annotation Accuracy**: Verify that ground truth labels are correct
3. **Physical Plausibility**: Check that physics simulations are realistic
4. **Diversity**: Ensure sufficient variation in the dataset
5. **Consistency**: Maintain consistent labeling across samples

### Validation Techniques
1. **Visual Inspection**: Manually review samples for quality
2. **Statistical Analysis**: Analyze data distributions and properties
3. **Model Performance**: Test model performance on both synthetic and real data
4. **Domain Gap Analysis**: Compare synthetic and real data distributions
5. **A/B Testing**: Compare models trained on different data sources

### Common Quality Issues
- **Rendering Artifacts**: Incorrect shadows, reflections, or lighting
- **Annotation Errors**: Incorrect labels or boundaries
- **Physics Inconsistencies**: Unrealistic object interactions
- **Limited Diversity**: Insufficient variation in generated data
- **Overfitting to Simulation**: Model performs poorly on real data

## Data Formats and Standards

### Common Data Formats
- **Images**: PNG, JPG for RGB data; EXR for high dynamic range
- **Depth**: NPY, MAT for depth maps; PCD for point clouds
- **Annotations**: COCO, Pascal VOC, YOLO formats for object detection
- **3D Data**: USD, OBJ, PLY for 3D models; PCD for point clouds
- **Sensor Data**: ROS bags, CSV, JSON for sensor readings

### Data Organization
```
dataset/
├── train/
│   ├── rgb/
│   ├── depth/
│   ├── semantic/
│   └── annotations/
├── val/
│   ├── rgb/
│   ├── depth/
│   ├── semantic/
│   └── annotations/
└── test/
    ├── rgb/
    ├── depth/
    ├── semantic/
    └── annotations/
```

## Integration with Machine Learning Pipelines

### Training Pipeline Integration
```python
# Example PyTorch data loader for synthetic data
import torch
from torch.utils.data import Dataset, DataLoader
import cv2
import numpy as np

class SyntheticRoboticsDataset(Dataset):
    def __init__(self, data_dir, transform=None):
        self.data_dir = data_dir
        self.transform = transform
        self.rgb_files = sorted([f for f in os.listdir(os.path.join(data_dir, 'rgb')) if f.endswith('.png')])

    def __len__(self):
        return len(self.rgb_files)

    def __getitem__(self, idx):
        # Load RGB image
        rgb_path = os.path.join(self.data_dir, 'rgb', self.rgb_files[idx])
        rgb_image = cv2.imread(rgb_path)
        rgb_image = cv2.cvtColor(rgb_image, cv2.COLOR_BGR2RGB)

        # Load corresponding depth
        depth_path = os.path.join(self.data_dir, 'depth', self.rgb_files[idx].replace('.png', '.npy'))
        depth_map = np.load(depth_path)

        # Load semantic segmentation
        semantic_path = os.path.join(self.data_dir, 'semantic', self.rgb_files[idx])
        semantic_map = cv2.imread(semantic_path, cv2.IMREAD_UNCHANGED)

        if self.transform:
            rgb_image = self.transform(rgb_image)

        sample = {
            'rgb': torch.from_numpy(rgb_image).permute(2, 0, 1).float() / 255.0,
            'depth': torch.from_numpy(depth_map).unsqueeze(0).float(),
            'semantic': torch.from_numpy(semantic_map).long()
        }

        return sample
```

### Validation with Real Data
```python
def validate_synthetic_data_model(synthetic_model, real_data_loader):
    """
    Validate model trained on synthetic data with real data
    """
    synthetic_model.eval()
    total_samples = 0
    correct_predictions = 0

    with torch.no_grad():
        for batch in real_data_loader:
            # Forward pass with real data
            outputs = synthetic_model(batch['rgb'])

            # Compare with real annotations
            predictions = torch.argmax(outputs, dim=1)
            correct_predictions += (predictions == batch['labels']).sum().item()
            total_samples += batch['labels'].size(0)

    accuracy = correct_predictions / total_samples
    print(f"Real data validation accuracy: {accuracy:.4f}")
    return accuracy
```

## Best Practices

### Environment Design
1. **Realistic Scenarios**: Design environments that reflect real-world use cases
2. **Diverse Conditions**: Include various lighting, weather, and object arrangements
3. **Proper Scaling**: Maintain correct scale relationships between objects
4. **Physics Accuracy**: Use realistic physical properties for objects

### Data Generation
1. **Consistent Annotation**: Maintain consistent labeling across all samples
2. **Balanced Datasets**: Ensure balanced representation of different classes/conditions
3. **Adequate Sample Size**: Generate sufficient data for robust training
4. **Quality Control**: Implement validation checks during generation

### Model Training
1. **Synthetic-to-Real Transfer**: Use techniques like domain adaptation
2. **Mixed Training**: Combine synthetic and real data when possible
3. **Progressive Complexity**: Start with simple scenarios and increase complexity
4. **Validation Strategy**: Regularly validate on real data

## Troubleshooting Common Issues

### Performance Issues
- **Slow Rendering**: Reduce scene complexity or resolution
- **Memory Issues**: Process data in batches or reduce sample size
- **Long Generation Times**: Optimize scene setup and use efficient algorithms

### Quality Issues
- **Unrealistic Images**: Check lighting, materials, and camera settings
- **Incorrect Annotations**: Verify sensor placement and configuration
- **Physics Problems**: Review object properties and constraints

### Integration Issues
- **Format Compatibility**: Ensure data formats match training pipeline expectations
- **Coordinate Systems**: Verify consistent coordinate system usage
- **Timing Issues**: Synchronize data collection with simulation steps

## Advanced Techniques

### Sim-to-Real Transfer
- **Domain Adaptation**: Techniques to adapt models from synthetic to real domains
- **Adversarial Training**: Use GANs to reduce domain gap
- **Fine-tuning**: Fine-tune synthetic-trained models on limited real data

### Active Data Generation
- **Curriculum Learning**: Start with simple scenarios and increase complexity
- **Active Learning**: Focus generation on challenging scenarios
- **Reinforcement Learning**: Use RL to optimize data generation strategies

## Next Steps

After completing this module, you should be able to:
- Set up synthetic data generation pipelines in Isaac Sim
- Apply domain randomization techniques for robust models
- Generate diverse, high-quality synthetic datasets
- Validate synthetic data quality and model performance
- Integrate synthetic data with machine learning pipelines
- Troubleshoot common synthetic data generation issues
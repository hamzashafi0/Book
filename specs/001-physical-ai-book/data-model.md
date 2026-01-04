# Data Model: Physical AI & Humanoid Robotics Book

## Learning Module
- **name**: string - The name of the learning module (e.g., "ROS 2 Fundamentals")
- **description**: string - Brief description of the module content and objectives
- **difficulty**: enum (beginner, intermediate, advanced) - Complexity level for the module
- **duration**: number - Estimated time to complete the module in hours
- **prerequisites**: array[LearningModule] - List of modules that should be completed before this one
- **objectives**: array[string] - Specific learning objectives for the module
- **content_sections**: array[ContentSection] - List of sections within the module

## Content Section
- **title**: string - Title of the content section
- **type**: enum (text, code_example, simulation, exercise, assessment) - Type of content
- **content**: string - Markdown content for the section
- **dependencies**: array[string] - Technical dependencies required for this section
- **learning_outcomes**: array[string] - What students should learn from this section

## Code Example
- **title**: string - Title of the code example
- **description**: string - Explanation of what the code example demonstrates
- **language**: string - Programming language (python, c++, etc.)
- **code**: string - The actual code content
- **explanation**: string - Detailed explanation of the code
- **module**: LearningModule - The module this example belongs to
- **simulation_scenario**: SimulationScenario - Optional simulation scenario for the example

## Simulation Scenario
- **name**: string - Name of the simulation scenario
- **description**: string - Description of the scenario and objectives
- **robot_model**: string - URDF model used in the scenario
- **environment**: string - Gazebo world file for the scenario
- **sensors**: array[string] - List of sensors configured in the scenario
- **tasks**: array[string] - Specific tasks the student needs to complete
- **validation_criteria**: array[string] - Criteria for validating successful completion

## Deployment Configuration
- **name**: string - Name of the deployment configuration
- **target_hardware**: enum (jetson_orin_nano, jetson_nx, jetson_agx) - Target Jetson platform
- **requirements**: array[string] - Hardware and software requirements
- **model_weights**: string - Path to model weights for deployment
- **execution_constraints**: object - CPU, memory, and timing constraints
- **validation_steps**: array[string] - Steps to validate successful deployment

## Assessment
- **title**: string - Title of the assessment
- **type**: enum (quiz, practical, project) - Type of assessment
- **module**: LearningModule - The module this assessment belongs to
- **questions**: array[Question] - List of questions for the assessment
- **passing_score**: number - Minimum score required to pass (0-100)
- **time_limit**: number - Time limit for completing the assessment in minutes

## Question
- **text**: string - The question text
- **type**: enum (multiple_choice, short_answer, practical) - Type of question
- **options**: array[string] - For multiple choice questions
- **correct_answer**: string - The correct answer
- **explanation**: string - Explanation of the correct answer
- **difficulty**: enum (easy, medium, hard) - Difficulty level of the question
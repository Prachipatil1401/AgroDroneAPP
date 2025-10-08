from roboflow import Roboflow

# Your Private API Key from Roboflow
API_KEY = "QEUEAInLMi3hpPTfRp4z"

# Initialize Roboflow
rf = Roboflow(api_key=API_KEY)

# Use your workspace name and project name
workspace_name = "personal"  # usually 'personal' for free accounts
project_name = "detect-and-classify-4-single-label-classification"

# Access project
project = rf.workspace(workspace_name).project(project_name)

# Download version 3 of the dataset for TensorFlow
dataset = project.version(3).download("tensorflow")

print("Dataset downloaded at:", dataset.location)

# infer_model.py
from roboflow import Roboflow

API_KEY = "f6IKrPXUjgXD5kGssBz0"
rf = Roboflow(api_key=API_KEY)
project = rf.workspace().project("detect-and-classify-4-single-label-classification-udmoo")
model = project.version(3).model

def run_inference(image_path):
    # image_path: local path of image
    result = model.predict(image_path, confidence=40, overlap=30).json()
    return result

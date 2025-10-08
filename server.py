# server.py
from flask import Flask, request, jsonify
from infer_model import run_inference
import base64

app = Flask(__name__)

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()

    if "image" not in data:
        return jsonify({"error": "No image provided"}), 400

    image_base64 = data["image"]

    try:
        # Save the image temporarily
        image_bytes = base64.b64decode(image_base64)
        with open("temp.jpg", "wb") as f:
            f.write(image_bytes)

        # Run inference
        result = run_inference("temp.jpg")
        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

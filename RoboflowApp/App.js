import React, { useState } from "react";
import {
  View,
  Text,
  Button,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

export default function App() {
  const [imageUri, setImageUri] = useState(null);
  const [prediction, setPrediction] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔗 Flask server URL (replace only if your IP changes)
  const SERVER_URL = "http://192.168.1.165:5000/predict";

  // 📸 Pick image from gallery
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 1,
    });

    if (!result.canceled) {
      const image = result.assets[0];
      setImageUri(image.uri);
      sendToServer(image.base64);
    }
  };

  // 🤳 Take a photo using camera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Camera access is required to take photos.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      base64: true,
      quality: 1,
    });

    if (!result.canceled) {
      const image = result.assets[0];
      setImageUri(image.uri);
      sendToServer(image.base64);
    }
  };

  // 🚀 Send image to Flask server for prediction
  const sendToServer = async (base64Image) => {
    setLoading(true);
    setPrediction("");

    try {
      const response = await fetch(SERVER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image }),
      });

      const data = await response.json();
      // Server should return: { "prediction": "Disease Name" }
      setPrediction(data.prediction || "No prediction found");
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Could not detect disease. Please check your server connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🌿 Plant Disease Detector 🌿</Text>

      <View style={styles.buttonContainer}>
        <Button title="Pick Image from Gallery" onPress={pickImage} />
        <View style={{ height: 10 }} />
        <Button title="Take Photo" onPress={takePhoto} />
      </View>

      {imageUri && (
        <Image source={{ uri: imageUri }} style={styles.image} />
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 20 }} />
      ) : (
        prediction && (
          <Text style={styles.prediction}>
            🌱 Predicted Disease: {prediction}
          </Text>
        )
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#E8F5E9",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 20,
    textAlign: "center",
  },
  buttonContainer: {
    width: "100%",
    marginBottom: 20,
  },
  image: {
    width: 250,
    height: 250,

    marginTop: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#81C784",
  },
  prediction: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1B5E20",
    marginTop: 20,
    textAlign: "center",
  },
});

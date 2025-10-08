package com.example.diseasedetector

import android.app.Activity
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.widget.Button
import android.widget.ImageView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import okhttp3.*
import java.io.File
import java.io.FileOutputStream
import java.io.IOException

class MainActivity : AppCompatActivity() {

    private val SELECT_IMAGE_REQUEST = 100
    private var selectedImageUri: Uri? = null

    private lateinit var imgPreview: ImageView
    private lateinit var txtResult: TextView
    private lateinit var btnSelectImage: Button
    private lateinit var btnPredict: Button

    // Change this to your Flask API URL
    private val API_URL = "http://192.168.1.xxx:5000/" // Replace with your PC IP

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        imgPreview = findViewById(R.id.imgPreview)
        txtResult = findViewById(R.id.txtResult)
        btnSelectImage = findViewById(R.id.btnSelectImage)
        btnPredict = findViewById(R.id.btnPredict)

        btnSelectImage.setOnClickListener {
            val intent = Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI)
            startActivityForResult(intent, SELECT_IMAGE_REQUEST)
        }

        btnPredict.setOnClickListener {
            selectedImageUri?.let { uploadImage(it) }
        }
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == SELECT_IMAGE_REQUEST && resultCode == Activity.RESULT_OK) {
            selectedImageUri = data?.data
            val inputStream = contentResolver.openInputStream(selectedImageUri!!)
            val bitmap = BitmapFactory.decodeStream(inputStream)
            imgPreview.setImageBitmap(bitmap)
        }
    }

    private fun uploadImage(uri: Uri) {
        txtResult.text = "Predicting..."
        val file = File(cacheDir, "temp_image.jpg")
        val inputStream = contentResolver.openInputStream(uri)
        val outputStream = FileOutputStream(file)
        inputStream?.copyTo(outputStream)
        outputStream.close()
        inputStream?.close()

        val client = OkHttpClient()
        val requestBody = MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart(
                "image",
                file.name,
                RequestBody.create(MediaType.parse("image/*"), file)
            )
            .build()

        val request = Request.Builder()
            .url(API_URL)
            .post(requestBody)
            .build()

        client.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                runOnUiThread { txtResult.text = "Error: ${e.message}" }
            }

            override fun onResponse(call: Call, response: Response) {
                val responseBody = response.body()?.string()
                runOnUiThread { txtResult.text = responseBody }
            }
        })
    }
}

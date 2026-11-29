import cloudinary 
import cloudinary.uploader
from dotenv import load_dotenv
from pathlib import Path
import os


env_path = Path(__file__).resolve().parents[2] / ".env.local"
load_dotenv(env_path)

cloudinary.config(
    cloud_name=os.getenv("CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)


def upload_model(file):
    filename =  Path(file.filename).stem

    result = cloudinary.uploader.upload(
        file,
        resource_type="raw" ,
        overwrite=True
    )
    return {
        "file_url":result["secure_url"],
        "file_size":result["bytes"]
    }
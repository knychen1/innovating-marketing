from fastapi import FastAPI, APIRouter, UploadFile, File, Form, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import base64


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class MemoryPhoto(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    content_type: str
    data: str  # Base64 encoded image data
    description: Optional[str] = ""
    uploaded_by: Optional[str] = "Guest"
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MemoryPhotoResponse(BaseModel):
    id: str
    filename: str
    content_type: str
    data: str
    description: str
    uploaded_by: str
    uploaded_at: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# Memory Photos Endpoints
ADMIN_PASSWORD = "marco40"  # Simple admin password for deletion

@api_router.post("/memories/upload")
async def upload_memory_photo(file: UploadFile = File(...), uploaded_by: str = Form("Guest"), description: str = Form("")):
    # Validate file type - images and videos
    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/quicktime", "video/webm"]
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="File type not allowed. Please upload images (JPEG, PNG, GIF, WebP) or videos (MP4, MOV, WebM).")
    
    # Read and encode file
    content = await file.read()
    
    # Limit file size to 50MB for videos, 10MB for images
    max_size = 50 * 1024 * 1024 if file.content_type.startswith("video/") else 10 * 1024 * 1024
    if len(content) > max_size:
        size_limit = "50MB" if file.content_type.startswith("video/") else "10MB"
        raise HTTPException(status_code=400, detail=f"File too large. Maximum size is {size_limit}.")
    
    base64_data = base64.b64encode(content).decode('utf-8')
    
    photo = MemoryPhoto(
        filename=file.filename,
        content_type=file.content_type,
        data=base64_data,
        description=description,
        uploaded_by=uploaded_by
    )
    
    doc = photo.model_dump()
    doc['uploaded_at'] = doc['uploaded_at'].isoformat()
    
    await db.memory_photos.insert_one(doc)
    
    return {"id": photo.id, "filename": photo.filename, "message": "File uploaded successfully"}

@api_router.get("/memories", response_model=List[MemoryPhotoResponse])
async def get_memory_photos():
    photos = await db.memory_photos.find({}, {"_id": 0}).sort("uploaded_at", -1).to_list(100)
    
    for photo in photos:
        if isinstance(photo['uploaded_at'], datetime):
            photo['uploaded_at'] = photo['uploaded_at'].isoformat()
        # Ensure optional fields exist for older photos
        if 'description' not in photo:
            photo['description'] = ""
        if 'uploaded_by' not in photo:
            photo['uploaded_by'] = "Guest"
    
    return photos

@api_router.delete("/memories/{photo_id}")
async def delete_memory_photo(photo_id: str, password: str = ""):
    if password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    result = await db.memory_photos.delete_one({"id": photo_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Photo not found")
    return {"message": "File deleted successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
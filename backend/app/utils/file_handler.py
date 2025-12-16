import os
import uuid
from werkzeug.utils import secure_filename
from werkzeug.datastructures import FileStorage
from typing import Optional, List
import cloudinary
import cloudinary.uploader

# Configuration
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB in bytes

# Configure Cloudinary (optional - for cloud storage)
# Set these in your .env file:
# CLOUDINARY_CLOUD_NAME=your_cloud_name
# CLOUDINARY_API_KEY=your_api_key
# CLOUDINARY_API_SECRET=your_api_secret
cloudinary.config(
    cloud_name=os.getenv('CLOUDINARY_CLOUD_NAME'),
    api_key=os.getenv('CLOUDINARY_API_KEY'),
    api_secret=os.getenv('CLOUDINARY_API_SECRET')
)

# Local upload folder (fallback if not using Cloudinary)
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


def allowed_file(filename: str) -> bool:
    """Check if file extension is allowed"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def validate_file(file: FileStorage) -> tuple[bool, Optional[str]]:
    """
    Validate file type and size
    Returns: (is_valid, error_message)
    """
    if not file:
        return False, "No file provided"
    
    if file.filename == '':
        return False, "No filename provided"
    
    if not allowed_file(file.filename):
        return False, f"File type not allowed. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"
    
    # Check file size (read file content)
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)  # Reset file pointer
    
    if file_size > MAX_FILE_SIZE:
        return False, f"File too large. Maximum size: {MAX_FILE_SIZE // (1024 * 1024)}MB"
    
    return True, None


def upload_to_cloudinary(file: FileStorage, folder: str = "fundraisers") -> Optional[str]:
    """
    Upload file to Cloudinary
    Returns: URL of uploaded image or None if failed
    """
    try:
        # Upload to Cloudinary
        result = cloudinary.uploader.upload(
            file,
            folder=folder,
            resource_type="image",
            allowed_formats=list(ALLOWED_EXTENSIONS)
        )
        return result.get('secure_url')
    except Exception as e:
        print(f"Cloudinary upload error: {e}")
        return None


def save_file_locally(file: FileStorage, subfolder: str = "fundraisers") -> Optional[dict]:
    """
    Save file to local filesystem
    Returns: dict with file info or None if failed
    """
    try:
        # Create unique filename
        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4()}_{filename}"
        
        # Create subfolder if it doesn't exist
        folder_path = os.path.join(UPLOAD_FOLDER, subfolder)
        os.makedirs(folder_path, exist_ok=True)
        
        # Save file
        file_path = os.path.join(folder_path, unique_filename)
        file.save(file_path)
        
        # Get file size
        file_size = os.path.getsize(file_path)
        
        # Return file information
        relative_path = os.path.join(subfolder, unique_filename)
        return {
            'filename': unique_filename,
            'file_path': relative_path,
            'file_size': file_size
        }
    except Exception as e:
        print(f"Local file save error: {e}")
        return None


def handle_file_upload(file: FileStorage, use_cloudinary: bool = False, folder: str = "fundraisers") -> tuple[Optional[dict], Optional[str]]:
    """
    Handle file upload (either to Cloudinary or local storage)
    Returns: (file_info_dict, error_message)
    file_info_dict contains: filename, file_path, file_size
    """
    # Validate file
    is_valid, error = validate_file(file)
    if not is_valid:
        return None, error
    
    # Upload file
    if use_cloudinary and cloudinary.config().cloud_name:
        file_url = upload_to_cloudinary(file, folder)
        if file_url:
            # For Cloudinary, return URL as file_path
            return {
                'filename': secure_filename(file.filename),
                'file_path': file_url,
                'file_size': None  # Cloudinary doesn't give us size directly
            }, None
        else:
            return None, "Failed to upload to Cloudinary"
    else:
        # Fallback to local storage
        file_info = save_file_locally(file, folder)
        if file_info:
            return file_info, None
        else:
            return None, "Failed to save file locally"


def handle_multiple_files(files: List[FileStorage], use_cloudinary: bool = False, folder: str = "fundraisers") -> tuple[List[str], List[str]]:
    """
    Handle multiple file uploads
    Returns: (list_of_urls/paths, list_of_errors)
    """
    uploaded_files = []
    errors = []
    
    for file in files:
        file_url, error = handle_file_upload(file, use_cloudinary, folder)
        if file_url:
            uploaded_files.append(file_url)
        else:
            errors.append(error or "Unknown error")
    
    return uploaded_files, errors


def delete_file_from_cloudinary(file_url: str) -> bool:
    """
    Delete file from Cloudinary using its URL
    Returns: True if successful, False otherwise
    """
    try:
        # Extract public_id from URL
        public_id = file_url.split('/')[-1].split('.')[0]
        cloudinary.uploader.destroy(public_id)
        return True
    except Exception as e:
        print(f"Error deleting from Cloudinary: {e}")
        return False


def delete_file_locally(file_path: str) -> bool:
    """
    Delete file from local filesystem
    Returns: True if successful, False otherwise
    """
    try:
        full_path = os.path.join(UPLOAD_FOLDER, file_path)
        if os.path.exists(full_path):
            os.remove(full_path)
            return True
        return False
    except Exception as e:
        print(f"Error deleting local file: {e}")
        return False


def delete_file(file_path: str, use_cloudinary: bool = False) -> bool:
    """
    Delete a file from either Cloudinary or local storage.
    """
    if use_cloudinary and file_path.startswith('http'):
        return delete_file_from_cloudinary(file_path)
    else:
        return delete_file_locally(file_path)

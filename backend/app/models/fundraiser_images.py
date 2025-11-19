from app.database import execute_query
from typing import List, Optional, Dict
from datetime import datetime
import psycopg2


class FundraiserImage:
    """Model for fundraiser image albums (similar structure to UpdateImage)"""
    
    def __init__(self, image_id=None, fundraiser_id=None, filename=None, 
                 file_path=None, original_filename=None, file_size=None,
                 mime_type=None, display_order=0, uploaded_at=None):
        self.image_id = image_id
        self.fundraiser_id = fundraiser_id
        self.filename = filename
        self.file_path = file_path
        self.original_filename = original_filename
        self.file_size = file_size
        self.mime_type = mime_type
        self.display_order = display_order
        self.uploaded_at = uploaded_at

    @classmethod
    def from_dict(cls, data: Dict) -> 'FundraiserImage':
        """Create FundraiserImage instance from dictionary"""
        return cls(
            image_id=data.get('image_id'),
            fundraiser_id=data.get('fundraiser_id'),
            filename=data.get('filename'),
            file_path=data.get('file_path'),
            original_filename=data.get('original_filename'),
            file_size=data.get('file_size'),
            mime_type=data.get('mime_type'),
            display_order=data.get('display_order', 0),
            uploaded_at=data.get('uploaded_at')
        )

    def to_dict(self) -> Dict:
        """Convert to dictionary"""
        return {
            'image_id': self.image_id,
            'fundraiser_id': self.fundraiser_id,
            'filename': self.filename,
            'file_path': self.file_path,
            'original_filename': self.original_filename,
            'file_size': self.file_size,
            'mime_type': self.mime_type,
            'display_order': self.display_order,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None
        }

    @classmethod
    def create(cls, fundraiser_id: str, filename: str, file_path: str,
               original_filename: str = None, file_size: int = None,
               mime_type: str = None, display_order: int = 0) -> 'FundraiserImage':
        """Create a new fundraiser image with retry logic for duplicate key errors"""
        query = """
            INSERT INTO fundraiser_images 
            (fundraiser_id, filename, file_path, original_filename, 
             file_size, mime_type, display_order)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING image_id, fundraiser_id, filename, file_path, 
                      original_filename, file_size, mime_type, display_order, uploaded_at
        """
        
        # Retry up to 3 times in case of duplicate key errors
        max_retries = 3
        for attempt in range(max_retries):
            try:
                result = execute_query(
                    query,
                    (fundraiser_id, filename, file_path, original_filename, 
                     file_size, mime_type, display_order),
                    fetch=True,
                    fetch_one=True
                )
                return cls.from_dict(result)
            except psycopg2.errors.UniqueViolation as e:
                if attempt < max_retries - 1:
                    print(f"Duplicate key error on attempt {attempt + 1}, retrying...")
                    # The sequence will auto-increment on next attempt
                    continue
                else:
                    print(f"Failed after {max_retries} attempts due to duplicate key")
                    raise
            except Exception as e:
                # Re-raise any other exceptions immediately
                raise

    @classmethod
    def create_multiple(cls, fundraiser_id: str, image_data: List[Dict]) -> List['FundraiserImage']:
        """
        Create multiple images for a fundraiser
        
        Args:
            fundraiser_id: ID of the fundraiser
            image_data: List of dicts with keys: 'filename', 'file_path', 
                       'original_filename', 'file_size', 'mime_type', 'display_order'
        """
        images = []
        for data in image_data:
            image = cls.create(
                fundraiser_id=fundraiser_id,
                filename=data.get('filename'),
                file_path=data.get('file_path'),
                original_filename=data.get('original_filename'),
                file_size=data.get('file_size'),
                mime_type=data.get('mime_type'),
                display_order=data.get('display_order', 0)
            )
            images.append(image)
        return images

    @classmethod
    def find_by_fundraiser(cls, fundraiser_id: str) -> List['FundraiserImage']:
        """Get all images for a fundraiser"""
        query = """
            SELECT image_id, fundraiser_id, filename, file_path, 
                   original_filename, file_size, mime_type, display_order, uploaded_at
            FROM fundraiser_images
            WHERE fundraiser_id = %s
            ORDER BY display_order ASC
        """
        results = execute_query(query, (fundraiser_id,), fetch=True)
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_by_id(cls, image_id: str) -> Optional['FundraiserImage']:
        """Find a specific image by ID"""
        query = """
            SELECT image_id, fundraiser_id, filename, file_path, 
                   original_filename, file_size, mime_type, display_order, uploaded_at
            FROM fundraiser_images
            WHERE image_id = %s
        """
        result = execute_query(query, (image_id,), fetch=True, fetch_one=True)
        return cls.from_dict(result) if result else None

    def update_order(self, new_order: int) -> bool:
        """Update the display order of an image"""
        query = """
            UPDATE fundraiser_images
            SET display_order = %s
            WHERE image_id = %s
        """
        execute_query(query, (new_order, self.image_id))
        self.display_order = new_order
        return True

    def delete(self) -> bool:
        """Delete an image"""
        query = "DELETE FROM fundraiser_images WHERE image_id = %s"
        rowcount = execute_query(query, (self.image_id,), fetch=False)
        return rowcount > 0

    @classmethod
    def delete_by_fundraiser(cls, fundraiser_id: str) -> bool:
        """Delete all images for a fundraiser"""
        query = "DELETE FROM fundraiser_images WHERE fundraiser_id = %s"
        execute_query(query, (fundraiser_id,))
        return True

    @classmethod
    def count_by_fundraiser(cls, fundraiser_id: str) -> int:
        """Count images for a fundraiser"""
        query = "SELECT COUNT(*) as count FROM fundraiser_images WHERE fundraiser_id = %s"
        result = execute_query(query, (fundraiser_id,), fetch=True, fetch_one=True)
        return result['count'] if result else 0

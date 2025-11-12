from app.database import execute_query
from typing import Optional, List, Dict


class UpdateImage:
    def __init__(self, image_id=None, update_id=None, filename=None,
                 file_path=None, original_filename=None, file_size=None,
                 mime_type=None, display_order=0, uploaded_at=None):
        self.image_id = image_id
        self.update_id = update_id
        self.filename = filename
        self.file_path = file_path
        self.original_filename = original_filename
        self.file_size = file_size
        self.mime_type = mime_type
        self.display_order = display_order
        self.uploaded_at = uploaded_at

    @classmethod
    def from_dict(cls, data: Dict) -> 'UpdateImage':
        """Create UpdateImage instance from dictionary"""
        return cls(
            image_id=data.get('image_id'),
            update_id=data.get('update_id'),
            filename=data.get('filename'),
            file_path=data.get('file_path'),
            original_filename=data.get('original_filename'),
            file_size=data.get('file_size'),
            mime_type=data.get('mime_type'),
            display_order=data.get('display_order'),
            uploaded_at=data.get('uploaded_at')
        )

    @classmethod
    def create(cls, update_id: str, filename: str, file_path: str,
               original_filename: Optional[str] = None, file_size: Optional[int] = None,
               mime_type: Optional[str] = None, display_order: int = 0) -> 'UpdateImage':
        """Create a new update image"""
        query = """
            INSERT INTO update_images 
            (update_id, filename, file_path, original_filename, file_size, mime_type, display_order)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING image_id, update_id, filename, file_path, original_filename, 
                      file_size, mime_type, display_order, uploaded_at
        """
        result = execute_query(
            query, 
            (update_id, filename, file_path, original_filename, file_size, mime_type, display_order),
            fetch_one=True
        )
        if result:
            return cls.from_dict(result)
        return None

    @classmethod
    def get_by_update(cls, update_id: str) -> List['UpdateImage']:
        """Get all images for a specific update"""
        query = """
            SELECT image_id, update_id, filename, file_path, original_filename,
                   file_size, mime_type, display_order, uploaded_at
            FROM update_images
            WHERE update_id = %s
            ORDER BY display_order, uploaded_at
        """
        results = execute_query(query, (update_id,), fetch=True, fetch_one=False)
        return [cls.from_dict(row) for row in results] if results else []

    @classmethod
    def delete(cls, image_id: str) -> bool:
        """Delete an update image"""
        query = "DELETE FROM update_images WHERE image_id = %s RETURNING image_id"
        result = execute_query(query, (image_id,), fetch_one=True)
        return result is not None

    def to_dict(self) -> Dict:
        """Convert UpdateImage instance to dictionary"""
        return {
            'image_id': self.image_id,
            'update_id': self.update_id,
            'filename': self.filename,
            'file_path': self.file_path,
            'original_filename': self.original_filename,
            'file_size': self.file_size,
            'mime_type': self.mime_type,
            'display_order': self.display_order,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None
        }

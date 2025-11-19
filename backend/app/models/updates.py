from app.database import execute_query
from datetime import datetime
from typing import Optional, List, Dict

class Update:
    def __init__(self, update_id=None, fundraiser_id=None, title=None, 
                 content=None, created_at=None, fundraiser_title=None, organizer_name=None):
        self.update_id = update_id
        self.fundraiser_id = fundraiser_id
        self.title = title
        self.content = content
        self.created_at = created_at
        self.fundraiser_title = fundraiser_title
        self.organizer_name = organizer_name

    @classmethod
    def from_dict(cls, data: Dict) -> 'Update':
        """Create Update instance from dictionary (RealDictCursor result)"""
        return cls(
            update_id=data.get('update_id'),
            fundraiser_id=data.get('fundraiser_id'),
            title=data.get('title'),
            content=data.get('content'),
            created_at=data.get('created_at'),
            fundraiser_title=data.get('fundraiser_title'),
            organizer_name=data.get('organizer_name')
        )

    @classmethod
    def create(cls, fundraiser_id: str, title: str, content: str) -> 'Update':
        """Create a new update for a fundraiser"""
        query = """
            INSERT INTO updates 
            (fundraiser_id, title, content)
            VALUES (%s, %s, %s)
            RETURNING update_id, fundraiser_id, title, content, created_at
        """
        result = execute_query(query, (fundraiser_id, title, content), fetch_one=True)
        if result:
            return cls.from_dict(result)
        return None

    @classmethod
    def get_by_id(cls, update_id: str) -> Optional['Update']:
        """Get a single update by ID"""
        query = """
            SELECT u.update_id, u.fundraiser_id, u.title, u.content, u.created_at,
                   f.title as fundraiser_title,
                   CONCAT(f.organizer_first_name, ' ', f.organizer_last_name) as organizer_name
            FROM updates u
            LEFT JOIN fundraiser f ON u.fundraiser_id = f.fundraiser_id
            WHERE u.update_id = %s
        """
        result = execute_query(query, (update_id,), fetch=True, fetch_one=True)
        if result:
            return cls.from_dict(result)
        return None

    @classmethod
    def get_by_fundraiser(cls, fundraiser_id: str, only_approved: bool = False) -> List['Update']:
        """Get all updates for a specific fundraiser"""
        if only_approved:
            query = """
                SELECT u.update_id, u.fundraiser_id, u.title, u.content, u.created_at,
                       f.title as fundraiser_title,
                       CONCAT(f.organizer_first_name, ' ', f.organizer_last_name) as organizer_name
                FROM updates u
                LEFT JOIN fundraiser f ON u.fundraiser_id = f.fundraiser_id
                WHERE u.fundraiser_id = %s AND f.approval_status = 'approved'
                ORDER BY u.created_at DESC
            """
        else:
            query = """
                SELECT u.update_id, u.fundraiser_id, u.title, u.content, u.created_at,
                       f.title as fundraiser_title,
                       CONCAT(f.organizer_first_name, ' ', f.organizer_last_name) as organizer_name
                FROM updates u
                LEFT JOIN fundraiser f ON u.fundraiser_id = f.fundraiser_id
                WHERE u.fundraiser_id = %s
                ORDER BY u.created_at DESC
            """
        results = execute_query(query, (fundraiser_id,), fetch=True, fetch_one=False)
        return [cls.from_dict(row) for row in results] if results else []

    @classmethod
    def get_all(cls, only_approved: bool = False) -> List['Update']:
        """Get all updates"""
        print(f"[Update.get_all] only_approved={only_approved}")
        if only_approved:
            query = """
                SELECT u.update_id, u.fundraiser_id, u.title, u.content, u.created_at,
                       f.title as fundraiser_title,
                       CONCAT(f.organizer_first_name, ' ', f.organizer_last_name) as organizer_name
                FROM updates u
                LEFT JOIN fundraiser f ON u.fundraiser_id = f.fundraiser_id
                WHERE f.approval_status = 'approved'
                ORDER BY u.created_at DESC
            """
            print("[Update.get_all] Using APPROVED ONLY query")
        else:
            query = """
                SELECT u.update_id, u.fundraiser_id, u.title, u.content, u.created_at,
                       f.title as fundraiser_title,
                       CONCAT(f.organizer_first_name, ' ', f.organizer_last_name) as organizer_name
                FROM updates u
                LEFT JOIN fundraiser f ON u.fundraiser_id = f.fundraiser_id
                ORDER BY u.created_at DESC
            """
            print("[Update.get_all] Using ALL updates query")
        results = execute_query(query, fetch=True, fetch_one=False)
        print(f"[Update.get_all] Returned {len(results) if results else 0} updates")
        return [cls.from_dict(row) for row in results] if results else []

    def update(self, title: Optional[str] = None, content: Optional[str] = None) -> bool:
        """Update an existing update"""
        updates = []
        params = []
        
        if title is not None:
            updates.append("title = %s")
            params.append(title)
        
        if content is not None:
            updates.append("content = %s")
            params.append(content)
        
        if not updates:
            return False
        
        params.append(self.update_id)
        query = f"""
            UPDATE updates
            SET {', '.join(updates)}
            WHERE update_id = %s
            RETURNING update_id, fundraiser_id, title, content, created_at
        """
        
        result = execute_query(query, tuple(params), fetch_one=True)
        if result:
            self.title = result['title']
            self.content = result['content']
            return True
        return False

    @classmethod
    def delete(cls, update_id: str) -> bool:
        """Delete an update"""
        query = "DELETE FROM updates WHERE update_id = %s RETURNING update_id"
        result = execute_query(query, (update_id,), fetch_one=True)
        return result is not None

    def to_dict(self) -> Dict:
        """Convert Update instance to dictionary"""
        return {
            'update_id': self.update_id,
            'fundraiser_id': self.fundraiser_id,
            'title': self.title,
            'content': self.content,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'fundraiser_title': self.fundraiser_title,
            'organizer_name': self.organizer_name
        }

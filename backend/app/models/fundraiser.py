from database import execute_query
from datetime import datetime
from typing import Optional, List, Dict

class Fundraiser:
    def __init__(self, fundraiser_id=None, title=None, organizer=None, 
                 goal_money=None, goal_date=None, fundraiser_status='active',
                 approval_status='unapproved', description=None, image=None,
                 time_created=None):
        self.fundraiser_id = fundraiser_id
        self.title = title
        self.organizer = organizer
        self.goal_money = goal_money
        self.goal_date = goal_date
        self.fundraiser_status = fundraiser_status
        self.approval_status = approval_status
        self.description = description
        self.image = image
        self.time_created = time_created

    @classmethod
    def from_dict(cls, data: Dict) -> 'Fundraiser':
        """Create Fundraiser instance from dictionary (RealDictCursor result)"""
        return cls(
            fundraiser_id=data.get('fundraiser_id'),
            title=data.get('title'),
            organizer=data.get('organizer'),
            goal_money=data.get('goal_money'),
            goal_date=data.get('goal_date'),
            fundraiser_status=data.get('fundraiser_status'),
            approval_status=data.get('approval_status'),
            description=data.get('description'),
            image=data.get('image'),
            time_created=data.get('time_created')
        )

    @classmethod
    def create(cls, title: str, organizer: str, goal_money: Optional[float] = None,
               goal_date: Optional[datetime] = None, description: Optional[str] = None,
               image: Optional[str] = None) -> 'Fundraiser':
        """Create a new fundraiser"""
        query = """
            INSERT INTO fundraiser 
            (title, organizer, goal_money, goal_date, description, image)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING fundraiser_id, title, organizer, goal_money, goal_date,
                      fundraiser_status, approval_status, description, image, time_created
        """
        result = execute_query(
            query, 
            (title, organizer, goal_money, goal_date, description, image),
            fetch=True,
            fetch_one=True
        )
        return cls.from_dict(result)

    @classmethod
    def find_by_id(cls, fundraiser_id: str) -> Optional['Fundraiser']:
        """Find fundraiser by ID"""
        query = """
            SELECT fundraiser_id, title, organizer, goal_money, goal_date,
                   fundraiser_status, approval_status, description, image, time_created
            FROM fundraiser
            WHERE fundraiser_id = %s
        """
        result = execute_query(query, (fundraiser_id,), fetch=True, fetch_one=True)
        return cls.from_dict(result) if result else None

    @classmethod
    def find_all(cls, limit: int = 100, offset: int = 0) -> List['Fundraiser']:
        """Get all fundraisers with pagination"""
        query = """
            SELECT fundraiser_id, title, organizer, goal_money, goal_date,
                   fundraiser_status, approval_status, description, image, time_created
            FROM fundraiser
            ORDER BY time_created DESC
            LIMIT %s OFFSET %s
        """
        results = execute_query(query, (limit, offset), fetch=True)
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_by_organizer(cls, organizer: str) -> List['Fundraiser']:
        """Find all fundraisers by organizer"""
        query = """
            SELECT fundraiser_id, title, organizer, goal_money, goal_date,
                   fundraiser_status, approval_status, description, image, time_created
            FROM fundraiser
            WHERE organizer = %s
            ORDER BY time_created DESC
        """
        results = execute_query(query, (organizer,), fetch=True)
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_by_status(cls, fundraiser_status: str, approval_status: Optional[str] = None) -> List['Fundraiser']:
        """Find fundraisers by status"""
        if approval_status:
            query = """
                SELECT fundraiser_id, title, organizer, goal_money, goal_date,
                       fundraiser_status, approval_status, description, image, time_created
                FROM fundraiser
                WHERE fundraiser_status = %s AND approval_status = %s
                ORDER BY time_created DESC
            """
            results = execute_query(query, (fundraiser_status, approval_status), fetch=True)
        else:
            query = """
                SELECT fundraiser_id, title, organizer, goal_money, goal_date,
                       fundraiser_status, approval_status, description, image, time_created
                FROM fundraiser
                WHERE fundraiser_status = %s
                ORDER BY time_created DESC
            """
            results = execute_query(query, (fundraiser_status,), fetch=True)
        
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_approved_active(cls) -> List['Fundraiser']:
        """Find all approved and active fundraisers (common use case)"""
        return cls.find_by_status('active', 'approved')

    def update(self) -> bool:
        """Update fundraiser"""
        query = """
            UPDATE fundraiser
            SET title = %s, organizer = %s, goal_money = %s, goal_date = %s,
                fundraiser_status = %s, approval_status = %s, description = %s, image = %s
            WHERE fundraiser_id = %s
        """
        rowcount = execute_query(
            query,
            (self.title, self.organizer, self.goal_money, self.goal_date,
             self.fundraiser_status, self.approval_status, self.description,
             self.image, self.fundraiser_id),
            fetch=False
        )
        return rowcount > 0

    def update_status(self, fundraiser_status: str) -> bool:
        """Update only fundraiser status"""
        query = """
            UPDATE fundraiser
            SET fundraiser_status = %s
            WHERE fundraiser_id = %s
        """
        rowcount = execute_query(query, (fundraiser_status, self.fundraiser_id), fetch=False)
        if rowcount > 0:
            self.fundraiser_status = fundraiser_status
            return True
        return False

    def update_approval(self, approval_status: str) -> bool:
        """Update only approval status"""
        query = """
            UPDATE fundraiser
            SET approval_status = %s
            WHERE fundraiser_id = %s
        """
        rowcount = execute_query(query, (approval_status, self.fundraiser_id), fetch=False)
        if rowcount > 0:
            self.approval_status = approval_status
            return True
        return False

    def delete(self) -> bool:
        """Delete fundraiser"""
        query = "DELETE FROM fundraiser WHERE fundraiser_id = %s"
        rowcount = execute_query(query, (self.fundraiser_id,), fetch=False)
        return rowcount > 0

    def to_dict(self) -> Dict:
        """Convert to dictionary for JSON serialization"""
        return {
            'fundraiser_id': self.fundraiser_id,
            'title': self.title,
            'organizer': self.organizer,
            'goal_money': float(self.goal_money) if self.goal_money else None,
            'goal_date': self.goal_date.isoformat() if self.goal_date else None,
            'fundraiser_status': self.fundraiser_status,
            'approval_status': self.approval_status,
            'description': self.description,
            'image': self.image,
            'time_created': self.time_created.isoformat() if self.time_created else None
        }

    def __repr__(self):
        return f"<Fundraiser {self.fundraiser_id}: {self.title}>"
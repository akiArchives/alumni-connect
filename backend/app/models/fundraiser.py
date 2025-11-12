from app.database import execute_query
from datetime import datetime
from typing import Optional, List, Dict
# included the organizer name since in displaying the components we need the organizer name
class Fundraiser:
    def __init__(self, fundraiser_id=None, organizer_id=None, title=None, 
                 goal_money=None, goal_date=None, money_raised=0.0, fundraiser_status='active',
                 approval_status='unapproved', description=None, image=None,
                 time_created=None, organizer_name=None):  
        self.fundraiser_id = fundraiser_id
        self.organizer_id = organizer_id
        self.organizer_name = organizer_name 
        self.title = title
        self.goal_money = goal_money
        self.goal_date = goal_date
        self.money_raised = money_raised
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
            organizer_id=data.get('organizer_id'),
            organizer_name=data.get('organizer_name'),  # ADD THIS
            title=data.get('title'),
            goal_money=data.get('goal_money'),
            goal_date=data.get('goal_date'),
            money_raised=data.get('money_raised'),
            fundraiser_status=data.get('fundraiser_status'),
            approval_status=data.get('approval_status'),
            description=data.get('description'),
            image=data.get('image'),
            time_created=data.get('time_created')
        )

    @classmethod
    def create(cls, title: str, organizer_id: str, goal_money: Optional[float] = None,
               goal_date: Optional[datetime] = None, description: Optional[str] = None,
               image: Optional[str] = None) -> 'Fundraiser':
        """Create a new fundraiser"""
        query = """
            INSERT INTO fundraiser 
            (title, organizer_id, goal_money, goal_date, description, image)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING fundraiser_id, title, organizer_id, goal_money, goal_date, money_raised,
                      fundraiser_status, approval_status, description, image, time_created
        """
        result = execute_query(
            query, 
            (title, organizer_id, goal_money, goal_date, description, image),
            fetch=True,
            fetch_one=True
        )
        return cls.from_dict(result)
    
    @classmethod
    def find_by_user(cls, user_id: str) -> List['Fundraiser']:
        """Get all fundraisers for a specific user"""
        return cls.find_by_organizer(user_id)

    @classmethod
    def find_by_user_and_status(cls, user_id: str, fundraiser_status: str, approval_status: Optional[str] = None) -> List['Fundraiser']:
        """Get fundraisers for a user filtered by status and optionally approval"""
        if approval_status:
            query = """
                SELECT f.fundraiser_id, f.title, f.organizer_id, f.goal_money, f.goal_date, 
                       f.money_raised, f.fundraiser_status, f.approval_status, f.description, 
                       f.image, f.time_created,
                       CONCAT(u.first_name, ' ', u.last_name) as organizer_name
                FROM fundraiser f
                JOIN users u ON f.organizer_id = u.userID
                WHERE f.organizer_id = %s AND f.fundraiser_status = %s AND f.approval_status = %s
                ORDER BY f.time_created DESC
            """
            results = execute_query(query, (user_id, fundraiser_status, approval_status), fetch=True)
        else:
            query = """
                SELECT f.fundraiser_id, f.title, f.organizer_id, f.goal_money, f.goal_date, 
                       f.money_raised, f.fundraiser_status, f.approval_status, f.description, 
                       f.image, f.time_created,
                       CONCAT(u.first_name, ' ', u.last_name) as organizer_name
                FROM fundraiser f
                JOIN users u ON f.organizer_id = u.userID
                WHERE f.organizer_id = %s AND f.fundraiser_status = %s
                ORDER BY f.time_created DESC
            """
            results = execute_query(query, (user_id, fundraiser_status), fetch=True)
        
        return [cls.from_dict(row) for row in results]
    


    @classmethod
    def find_by_id(cls, fundraiser_id: str) -> Optional['Fundraiser']:
        """Find fundraiser by ID with organizer name"""
        query = """
            SELECT f.fundraiser_id, f.title, f.organizer_id, f.goal_money, f.goal_date, 
                   f.money_raised, f.fundraiser_status, f.approval_status, f.description, 
                   f.image, f.time_created,
                   CONCAT(u.first_name, ' ', u.last_name) as organizer_name
            FROM fundraiser f
            JOIN users u ON f.organizer_id = u.userID
            WHERE f.fundraiser_id = %s
        """
        result = execute_query(query, (fundraiser_id,), fetch=True, fetch_one=True)
        return cls.from_dict(result) if result else None

    @classmethod
    def find_all(cls, limit: int = 20, offset: int = 0) -> List['Fundraiser']:
        """Get all fundraisers with pagination and organizer names"""
        query = """
            SELECT f.fundraiser_id, f.title, f.organizer_id, f.goal_money, f.goal_date, 
                   f.money_raised, f.fundraiser_status, f.approval_status, f.description, 
                   f.image, f.time_created,
                   CONCAT(u.first_name, ' ', u.last_name) as organizer_name
            FROM fundraiser f
            JOIN users u ON f.organizer_id = u.userID
            ORDER BY f.time_created DESC
            LIMIT %s OFFSET %s
        """
        
        results = execute_query(query, (limit, offset), fetch=True)
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_by_organizer(cls, organizer_id: str) -> List['Fundraiser']:
        """Find all fundraisers by organizer ID with organizer name"""
        query = """
            SELECT f.fundraiser_id, f.title, f.organizer_id, f.goal_money, f.goal_date, 
                   f.money_raised, f.fundraiser_status, f.approval_status, f.description, 
                   f.image, f.time_created,
                   CONCAT(u.first_name, ' ', u.last_name) as organizer_name
            FROM fundraiser f
            JOIN users u ON f.organizer_id = u.userID
            WHERE f.organizer_id = %s
            ORDER BY f.time_created DESC
        """
        results = execute_query(query, (organizer_id,), fetch=True)
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_by_status(cls, fundraiser_status: str, approval_status: Optional[str] = None) -> List['Fundraiser']:
        """Find fundraisers by status with organizer names"""
        if approval_status:
            query = """
                SELECT f.fundraiser_id, f.title, f.organizer_id, f.goal_money, f.goal_date, 
                       f.money_raised, f.fundraiser_status, f.approval_status, f.description, 
                       f.image, f.time_created,
                       CONCAT(u.first_name, ' ', u.last_name) as organizer_name
                FROM fundraiser f
                JOIN users u ON f.organizer_id = u.userID
                WHERE f.fundraiser_status = %s AND f.approval_status = %s
                ORDER BY f.time_created DESC
            """
            results = execute_query(query, (fundraiser_status, approval_status), fetch=True)
        else:
            query = """
                SELECT f.fundraiser_id, f.title, f.organizer_id, f.goal_money, f.goal_date, 
                       f.money_raised, f.fundraiser_status, f.approval_status, f.description, 
                       f.image, f.time_created,
                       CONCAT(u.first_name, ' ', u.last_name) as organizer_name
                FROM fundraiser f
                JOIN users u ON f.organizer_id = u.userID
                WHERE f.fundraiser_status = %s
                ORDER BY f.time_created DESC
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
            SET title = %s, organizer_id = %s, goal_money = %s, goal_date = %s,
                fundraiser_status = %s, approval_status = %s, description = %s, image = %s
            WHERE fundraiser_id = %s
        """
        rowcount = execute_query(
            query,
            (self.title, self.organizer_id, self.goal_money, self.goal_date,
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

    def update_money_raised(self, money_raised: float) -> bool:
        """Update only money raised when donating money"""
        query = """
            UPDATE fundraiser
            SET money_raised = %s
            WHERE fundraiser_id = %s
        """
        rowcount = execute_query(query, (money_raised, self.fundraiser_id), fetch=False)
        if rowcount is not None:
            self.money_raised = money_raised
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
            'organizer_id': self.organizer_id,
            'organizer_name': self.organizer_name, # add organizer name for
            'title': self.title,
            'goal_money': float(self.goal_money) if self.goal_money else None,
            'goal_date': (
                self.goal_date.isoformat() 
                if hasattr (self.goal_date, 'isoformat')
                else self.goal_date
            ),
            'money_raised': float(self.money_raised) if self.money_raised else 0,
            'fundraiser_status': self.fundraiser_status,
            'approval_status': self.approval_status,
            'description': self.description,
            'image': self.image,
            'time_created': (
                self.time_created.isoformat()
                if hasattr(self.time_created, "isoformat")
                else self.time_created
            ),
        }

    def __repr__(self):
        return f"<Fundraiser {self.fundraiser_id}: {self.title}>"
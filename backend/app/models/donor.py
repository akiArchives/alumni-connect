from datetime import datetime
from psycopg2.extras import RealDictCursor
from app.database import get_db

class Donor:
    def __init__(self, donor_id=None, first_name=None, last_name=None, 
                 email=None, organization=None, created_at=None, updated_at=None):
        self.donor_id = donor_id
        self.first_name = first_name
        self.last_name = last_name
        self.email = email
        self.organization = organization
        self.created_at = created_at
        self.updated_at = updated_at
    
    @classmethod
    def find_by_email(cls, email):
        """Find a donor by email address"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = "SELECT * FROM donors WHERE email = %s"
        cur.execute(query, (email,))
        data = cur.fetchone()
        cur.close()
        
        if data:
            return cls(**data)
        return None
    
    @classmethod
    def find_or_create(cls, first_name, last_name, email, organization=None):
        """Find existing donor by email or create new one"""
        # Try to find existing donor
        existing_donor = cls.find_by_email(email)
        if existing_donor:
            # Update organization if provided and different
            if organization and existing_donor.organization != organization:
                existing_donor.update_organization(organization)
            return existing_donor
        
        # Create new donor
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = """
            INSERT INTO donors (first_name, last_name, email, organization)
            VALUES (%s, %s, %s, %s)
            RETURNING *
        """
        cur.execute(query, (first_name, last_name, email, organization))
        data = cur.fetchone()
        conn.commit()
        cur.close()
        
        if data:
            return cls(**data)
        return None
    
    def update_organization(self, organization):
        """Update the organization for this donor"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = """
            UPDATE donors 
            SET organization = %s, updated_at = CURRENT_TIMESTAMP
            WHERE donor_id = %s
            RETURNING *
        """
        cur.execute(query, (organization, self.donor_id))
        data = cur.fetchone()
        conn.commit()
        cur.close()
        
        if data:
            self.organization = data['organization']
            self.updated_at = data['updated_at']
        
        return self
    
    @classmethod
    def get_by_id(cls, donor_id):
        """Get donor by ID"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = "SELECT * FROM donors WHERE donor_id = %s"
        cur.execute(query, (donor_id,))
        data = cur.fetchone()
        cur.close()
        
        if data:
            return cls(**data)
        return None
    
    def to_dict(self):
        """Convert donor object to dictionary"""
        return {
            'donor_id': self.donor_id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'email': self.email,
            'organization': self.organization,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

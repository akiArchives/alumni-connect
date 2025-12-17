from datetime import datetime
from psycopg2.extras import RealDictCursor
from app.database import get_db

class Donation:
    def __init__(self, donation_id=None, donor_id=None, fundraiser_id=None,
                 amount=None, message=None, is_anonymous=False, hide_amount=False,
                 status='pending', paymaya_transaction_id=None, paymaya_checkout_id=None,
                 paymaya_reference_number=None, created_at=None, updated_at=None):
        self.donation_id = donation_id
        self.donor_id = donor_id
        self.fundraiser_id = fundraiser_id
        self.amount = amount
        self.message = message
        self.is_anonymous = is_anonymous
        self.hide_amount = hide_amount
        self.status = status
        self.paymaya_transaction_id = paymaya_transaction_id
        self.paymaya_checkout_id = paymaya_checkout_id
        self.paymaya_reference_number = paymaya_reference_number
        self.created_at = created_at
        self.updated_at = updated_at
    
    @classmethod
    def create(cls, donor_id, fundraiser_id, amount, message=None, 
               is_anonymous=False, hide_amount=False):
        """Create a new donation"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = """
            INSERT INTO donations (donor_id, fundraiser_id, amount, message, 
                                   is_anonymous, hide_amount, status)
            VALUES (%s, %s, %s, %s, %s, %s, 'pending')
            RETURNING *
        """
        cur.execute(query, (donor_id, fundraiser_id, amount, message, 
                           is_anonymous, hide_amount))
        data = cur.fetchone()
        conn.commit()
        cur.close()
        
        if data:
            return cls(**data)
        return None
    
    @classmethod
    def get_by_id(cls, donation_id):
        """Get donation by ID"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = "SELECT * FROM donations WHERE donation_id = %s"
        cur.execute(query, (donation_id,))
        data = cur.fetchone()
        cur.close()
        
        if data:
            return cls(**data)
        return None
    
    @classmethod
    def get_by_fundraiser(cls, fundraiser_id, include_anonymous=False):
        """Get all donations for a fundraiser"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        if include_anonymous:
            query = """
                SELECT d.*, don.first_name, don.last_name, don.organization
                FROM donations d
                LEFT JOIN donors don ON d.donor_id = don.donor_id
                WHERE d.fundraiser_id = %s AND d.status = 'completed'
                ORDER BY d.created_at DESC
            """
        else:
            query = """
                SELECT d.*, don.first_name, don.last_name, don.organization
                FROM donations d
                LEFT JOIN donors don ON d.donor_id = don.donor_id
                WHERE d.fundraiser_id = %s AND d.status = 'completed' 
                      AND d.is_anonymous = FALSE
                ORDER BY d.created_at DESC
            """
        
        cur.execute(query, (fundraiser_id,))
        data = cur.fetchall()
        cur.close()
        
        return data
    
    def update_status(self, status, paymaya_transaction_id=None, paymaya_checkout_id=None):
        """Update donation status (e.g., from pending to completed)"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        # Store old status to check if we're transitioning to completed
        old_status = self.status
        
        query = """
            UPDATE donations 
            SET status = %s, 
                paymaya_transaction_id = COALESCE(%s, paymaya_transaction_id),
                paymaya_checkout_id = COALESCE(%s, paymaya_checkout_id),
                updated_at = CURRENT_TIMESTAMP
            WHERE donation_id = %s
            RETURNING *
        """
        cur.execute(query, (status, paymaya_transaction_id, paymaya_checkout_id, 
                           self.donation_id))
        data = cur.fetchone()
        
        if data:
            self.status = data['status']
            self.paymaya_transaction_id = data['paymaya_transaction_id']
            self.paymaya_checkout_id = data['paymaya_checkout_id']
            self.updated_at = data['updated_at']
            
            # If donation status changed to 'completed', update fundraiser money_raised
            if old_status != 'completed' and status == 'completed':
                update_query = """
                    UPDATE fundraiser
                    SET money_raised = money_raised + %s
                    WHERE fundraiser_id = %s
                """
                cur.execute(update_query, (self.amount, self.fundraiser_id))
        
        conn.commit()
        cur.close()
        
        return self
    
    @classmethod
    def get_total_by_fundraiser(cls, fundraiser_id):
        """Get total donation amount for a fundraiser"""
        conn = get_db()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        
        query = """
            SELECT COALESCE(SUM(amount), 0) as total
            FROM donations
            WHERE fundraiser_id = %s AND status = 'completed'
        """
        cur.execute(query, (fundraiser_id,))
        data = cur.fetchone()
        cur.close()
        
        return float(data['total']) if data else 0.0
    
    def update_reference_number(self, reference_number):
        """Update PayMaya reference number"""
        conn = get_db()
        cur = conn.cursor()
        
        query = """
            UPDATE donations 
            SET paymaya_reference_number = %s, updated_at = CURRENT_TIMESTAMP
            WHERE donation_id = %s
        """
        cur.execute(query, (reference_number, self.donation_id))
        conn.commit()
        cur.close()
        
        self.paymaya_reference_number = reference_number
    
    def to_dict(self):
        """Convert donation object to dictionary"""
        return {
            'donation_id': self.donation_id,
            'donor_id': self.donor_id,
            'fundraiser_id': self.fundraiser_id,
            'amount': float(self.amount) if self.amount else None,
            'message': self.message,
            'is_anonymous': self.is_anonymous,
            'hide_amount': self.hide_amount,
            'status': self.status,
            'paymaya_transaction_id': self.paymaya_transaction_id,
            'paymaya_checkout_id': self.paymaya_checkout_id,
            'paymaya_reference_number': self.paymaya_reference_number,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

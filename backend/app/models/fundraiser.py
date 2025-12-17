from app.database import execute_query
from datetime import datetime
from typing import Optional, List, Dict, Any
# included the organizer name since in displaying the components we need the organizer name
class Fundraiser:
    def __init__(self, fundraiser_id=None, organizer_id=None, title=None, 
                 goal_money=None, goal_date=None, money_raised=0.0, fundraiser_status='active',
                 approval_status='unapproved', description=None, image=None,
                 time_created=None, organizer_first_name=None, organizer_last_name=None,
                 donator_count=None, anonymous_donations_count=None, anonymous_donations_amount=None,
                 top_donation=None, first_donation=None, recent_donation=None,
                 organizer_email=None, organizer_account_created=None, organizer_year_grad=None,
                 organizer_fundraisers_created=None, organizer_fundraisers_completed=None):  
        self.fundraiser_id = fundraiser_id
        self.organizer_id = organizer_id
        self.organizer_first_name = organizer_first_name
        self.organizer_last_name = organizer_last_name
        # Computed property for backward compatibility
        self.organizer_name = f"{organizer_first_name} {organizer_last_name}" if organizer_first_name and organizer_last_name else None
        self.title = title
        self.goal_money = goal_money
        self.goal_date = goal_date
        self.money_raised = money_raised
        self.fundraiser_status = fundraiser_status
        self.approval_status = approval_status
        self.description = description
        self.image = image
        self.time_created = time_created
        self.organizer_email = organizer_email
        self.organizer_account_created = organizer_account_created
        self.organizer_year_grad = organizer_year_grad
        self.organizer_fundraisers_created = organizer_fundraisers_created
        self.organizer_fundraisers_completed = organizer_fundraisers_completed
        self.donator_count = donator_count
        self.anonymous_donations_count = anonymous_donations_count
        self.anonymous_donations_amount = anonymous_donations_amount
        self.top_donation = top_donation
        self.first_donation = first_donation
        self.recent_donation = recent_donation

    @classmethod
    def from_dict(cls, data: Dict) -> 'Fundraiser':
        """Create Fundraiser instance from dictionary (RealDictCursor result)"""
        return cls(
            fundraiser_id=data.get('fundraiser_id'),
            organizer_id=data.get('organizer_id'),
            organizer_first_name=data.get('organizer_first_name'),
            organizer_last_name=data.get('organizer_last_name'),
            title=data.get('title'),
            goal_money=data.get('goal_money'),
            goal_date=data.get('goal_date'),
            money_raised=data.get('money_raised'),
            fundraiser_status=data.get('fundraiser_status'),
            approval_status=data.get('approval_status'),
            description=data.get('description'),
            image=data.get('image'),
            time_created=data.get('time_created'),
            organizer_email=data.get('organizer_email'),
            organizer_account_created=data.get('organizer_account_created'),
            organizer_year_grad=data.get('organizer_year_grad'),
            organizer_fundraisers_created=data.get('organizer_fundraisers_created'),
            organizer_fundraisers_completed=data.get('organizer_fundraisers_completed')
        )

    @classmethod
    def create(cls, title: str, organizer_id: str, organizer_first_name: str, organizer_last_name: str,
               goal_money: Optional[float] = None, goal_date: Optional[datetime] = None, 
               description: Optional[str] = None, image: Optional[str] = None) -> 'Fundraiser':
        """Create a new fundraiser"""
        query = """
            INSERT INTO fundraiser 
            (title, organizer_id, organizer_first_name, organizer_last_name, goal_money, goal_date, description, image)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING fundraiser_id, title, organizer_id, organizer_first_name, organizer_last_name,
                      goal_money, goal_date, money_raised, fundraiser_status, approval_status, 
                      description, image, time_created
        """
        result = execute_query(
            query, 
            (title, organizer_id, organizer_first_name, organizer_last_name, goal_money, goal_date, description, image),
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
                SELECT fundraiser_id, title, organizer_id, organizer_first_name, organizer_last_name,
                       goal_money, goal_date, money_raised, fundraiser_status, approval_status, 
                       description, image, time_created
                FROM fundraiser
                WHERE organizer_id = %s AND fundraiser_status = %s AND approval_status = %s
                ORDER BY time_created DESC
            """
            results = execute_query(query, (user_id, fundraiser_status, approval_status), fetch=True)
        else:
            query = """
                SELECT fundraiser_id, title, organizer_id, organizer_first_name, organizer_last_name,
                       goal_money, goal_date, money_raised, fundraiser_status, approval_status, 
                       description, image, time_created
                FROM fundraiser
                WHERE organizer_id = %s AND fundraiser_status = %s
                ORDER BY time_created DESC
            """
            results = execute_query(query, (user_id, fundraiser_status), fetch=True)
        
        return [cls.from_dict(row) for row in results]
    


    @classmethod
    def find_by_id(cls, fundraiser_id: str) -> Optional['Fundraiser']:
        """Find fundraiser by ID"""
        query = """
            SELECT 
                f.fundraiser_id, f.title, f.organizer_id, 
                f.goal_money, f.goal_date, f.money_raised, f.fundraiser_status, f.approval_status, 
                f.description, f.image, f.time_created,
                u.first_name AS organizer_first_name,
                u.last_name AS organizer_last_name,
                u.email AS organizer_email,
                u.date_created AS organizer_account_created,
                u.year_grad AS organizer_year_grad,
                (SELECT COUNT(*) FROM fundraiser WHERE organizer_id = f.organizer_id) AS organizer_fundraisers_created,
                (SELECT COUNT(*) FROM fundraiser WHERE organizer_id = f.organizer_id AND fundraiser_status = 'completed') AS organizer_fundraisers_completed
            FROM fundraiser f
            JOIN users u ON f.organizer_id = u.userID
            WHERE f.fundraiser_id = %s
        """
        result = execute_query(query, (fundraiser_id,), fetch=True, fetch_one=True)
        
        if not result:
            return None

        fundraiser = cls.from_dict(result)

        # --- Begin fetching donation stats ---

        # Query for general donation stats
        stats_query = """
            SELECT
                COUNT(*) AS donator_count,       
                COALESCE(SUM(CASE WHEN is_anonymous = TRUE THEN 1 ELSE 0 END), 0) AS anonymous_donations_count,   
                COALESCE(SUM(CASE WHEN is_anonymous = TRUE THEN amount ELSE 0 END), 0) AS anonymous_donations_amount
            FROM donations
            WHERE fundraiser_id = %s AND status = 'completed';
        """


        stats_result = execute_query(stats_query, (fundraiser_id,), fetch=True, fetch_one=True)

        if stats_result:
            fundraiser.donator_count = stats_result['donator_count']
            fundraiser.anonymous_donations_count = stats_result['anonymous_donations_count']
            fundraiser.anonymous_donations_amount = float(stats_result['anonymous_donations_amount'] or 0)

        # Base query for specific donations (include anonymous for creator to see)
        donation_base_query = """
            SELECT dr.first_name, dr.last_name, dn.amount AS donated_amount, dn.created_at AS donated_at, 
                   dn.is_anonymous, dn.hide_amount
            FROM donations dn
            JOIN donors dr ON dn.donor_id = dr.donor_id
            WHERE dn.fundraiser_id = %s AND dn.status = 'completed'
        """

        # Find top donation
        top_donation_query = f"{donation_base_query} ORDER BY donated_amount DESC, donated_at DESC LIMIT 1;"
        top_donation_result = execute_query(top_donation_query, (fundraiser_id,), fetch=True, fetch_one=True)
        fundraiser.top_donation = cls._format_donation(top_donation_result, "Top Donation")

        # Find first donation
        first_donation_query = f"{donation_base_query} ORDER BY donated_at ASC, donated_amount DESC LIMIT 1;"
        first_donation_result = execute_query(first_donation_query, (fundraiser_id,), fetch=True, fetch_one=True)
        fundraiser.first_donation = cls._format_donation(first_donation_result, "First Donation")

        # Find recent donation
        recent_donation_query = f"{donation_base_query} ORDER BY donated_at DESC, donated_amount DESC LIMIT 1;"
        recent_donation_result = execute_query(recent_donation_query, (fundraiser_id,), fetch=True, fetch_one=True)
        fundraiser.recent_donation = cls._format_donation(recent_donation_result, "Recent Donation")

        return fundraiser

    @classmethod
    def get_donations(cls, fundraiser_id: str) -> List[Dict[str, Any]]:
        """Get all donations for a specific fundraiser"""
        query = """
            SELECT 
                dr.first_name, 
                dr.last_name, 
                dn.amount, 
                dn.message, 
                dn.is_anonymous, 
                dn.hide_amount, 
                dn.created_at
            FROM donations dn
            JOIN donors dr ON dn.donor_id = dr.donor_id
            WHERE dn.fundraiser_id = %s AND dn.status = 'completed'
            ORDER BY dn.created_at DESC
        """
        results = execute_query(query, (fundraiser_id,), fetch=True)
        
        donations = []
        if results:
            for row in results:
                first_name = row.get('first_name', '') or ''
                last_name = row.get('last_name', '') or ''
                name = f"{first_name} {last_name}".strip()
                
                donations.append({
                    "name": name,
                    "amount": float(row['amount']),
                    "label": "Donation",
                    "message": row.get('message'),
                    "is_anonymous": row.get('is_anonymous', False),
                    "hide_amount": row.get('hide_amount', False),
                    "created_at": row['created_at'].isoformat() if row.get('created_at') else None
                })
        return donations

    @staticmethod
    def _format_donation(donation_row: Dict, label: str) -> Optional[Dict[str, Any]]:
        """Helper to format a donation row from the DB."""
        if not donation_row:
            return None
        first_name = donation_row.get('first_name', '') or ''
        last_name = donation_row.get('last_name', '') or ''
        name = f"{first_name} {last_name}".strip()
        return {
            "name": name, 
            "amount": float(donation_row['donated_amount']), 
            "label": label, 
            "donated_at": donation_row['donated_at'].isoformat(),
            "is_anonymous": donation_row.get('is_anonymous', False),
            "hide_amount": donation_row.get('hide_amount', False)
        }
    @classmethod
    def find_all(cls, limit: int = 20, offset: int = 0) -> List['Fundraiser']:
        """Get all fundraisers with pagination"""
        query = """
            SELECT fundraiser_id, title, organizer_id, organizer_first_name, organizer_last_name,
                   goal_money, goal_date, money_raised, fundraiser_status, approval_status, 
                   description, image, time_created
            FROM fundraiser
            ORDER BY time_created DESC
            LIMIT %s OFFSET %s
        """
        
        results = execute_query(query, (limit, offset), fetch=True)
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_by_organizer(cls, organizer_id: str) -> List['Fundraiser']:
        """Find all fundraisers by organizer ID"""
        query = """
            SELECT fundraiser_id, title, organizer_id, organizer_first_name, organizer_last_name,
                   goal_money, goal_date, money_raised, fundraiser_status, approval_status, 
                   description, image, time_created
            FROM fundraiser
            WHERE organizer_id = %s
            ORDER BY time_created DESC
        """
        results = execute_query(query, (organizer_id,), fetch=True)
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_by_status(cls, fundraiser_status: str, approval_status: Optional[str] = None) -> List['Fundraiser']:
        """Find fundraisers by status"""
        if approval_status:
            query = """
                SELECT fundraiser_id, title, organizer_id, organizer_first_name, organizer_last_name,
                       goal_money, goal_date, money_raised, fundraiser_status, approval_status, 
                       description, image, time_created
                FROM fundraiser
                WHERE fundraiser_status = %s AND approval_status = %s
                ORDER BY time_created DESC
            """
            results = execute_query(query, (fundraiser_status, approval_status), fetch=True)
        else:
            query = """
                SELECT fundraiser_id, title, organizer_id, organizer_first_name, organizer_last_name,
                       goal_money, goal_date, money_raised, fundraiser_status, approval_status, 
                       description, image, time_created
                FROM fundraiser
                WHERE fundraiser_status = %s
                ORDER BY time_created DESC
            """
            results = execute_query(query, (fundraiser_status,), fetch=True)
        
        return [cls.from_dict(row) for row in results]

    @classmethod
    def find_approved_active(cls) -> List['Fundraiser']:
        """Find all approved and active fundraisers (common use case)"""
        # First, auto-complete any fundraisers that have met their goals
        cls.auto_complete_fundraisers()
        return cls.find_by_status('active', 'approved')

    @classmethod
    def auto_complete_fundraisers(cls) -> int:
        """
        Automatically mark fundraisers as completed if they have:
        1. Reached their monetary goal (money_raised >= goal_money)
        2. Passed their deadline date (goal_date < NOW())
        Returns the number of fundraisers updated.
        """
        query = """
            UPDATE fundraiser
            SET fundraiser_status = 'completed'
            WHERE fundraiser_status = 'active'
            AND (
                (goal_money IS NOT NULL AND money_raised >= goal_money)
                OR (goal_date IS NOT NULL AND goal_date < NOW())
            )
        """
        rowcount = execute_query(query, fetch=False)
        if rowcount and rowcount > 0:
            print(f"Auto-completed {rowcount} fundraiser(s)")
        return rowcount if rowcount else 0

    def check_and_complete(self) -> bool:
        """
        Check if this fundraiser should be marked as completed and update if so.
        Returns True if the fundraiser was marked as completed.
        """
        if self.fundraiser_status == 'completed':
            return False
        
        should_complete = False
        
        # Check monetary goal
        if self.goal_money is not None and self.money_raised >= self.goal_money:
            should_complete = True
        
        # Check deadline
        if self.goal_date is not None:
            goal_datetime = self.goal_date if isinstance(self.goal_date, datetime) else datetime.fromisoformat(str(self.goal_date))
            if goal_datetime < datetime.now():
                should_complete = True
        
        if should_complete:
            return self.update_status('completed')
        
        return False

    def update(self) -> bool:
        """Update fundraiser"""
        query = """
            UPDATE fundraiser
            SET title = %s, organizer_id = %s, organizer_first_name = %s, organizer_last_name = %s,
                goal_money = %s, goal_date = %s, fundraiser_status = %s, approval_status = %s, 
                description = %s, image = %s
            WHERE fundraiser_id = %s
        """
        rowcount = execute_query(
            query,
            (self.title, self.organizer_id, self.organizer_first_name, self.organizer_last_name,
             self.goal_money, self.goal_date, self.fundraiser_status, self.approval_status, 
             self.description, self.image, self.fundraiser_id),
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
        data = {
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
        # Add creator details if they exist
        if self.organizer_email is not None:
            data['organizer_email'] = self.organizer_email
            data['organizer_account_created'] = (
                self.organizer_account_created.isoformat()
                if hasattr(self.organizer_account_created, 'isoformat')
                else self.organizer_account_created
            )
            data['organizer_year_grad'] = self.organizer_year_grad
            data['organizer_fundraisers_created'] = self.organizer_fundraisers_created
            data['organizer_fundraisers_completed'] = self.organizer_fundraisers_completed

        # Add donation details if they exist
        if self.donator_count is not None:
            data['donator_count'] = self.donator_count
            data['anonymous_donations_count'] = self.anonymous_donations_count
            data['anonymous_donations_amount'] = self.anonymous_donations_amount
            data['top_donation'] = self.top_donation
            data['first_donation'] = self.first_donation
            data['recent_donation'] = self.recent_donation
        
        return data


    def __repr__(self):
        return f"<Fundraiser {self.fundraiser_id}: {self.title}>"
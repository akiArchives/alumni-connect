"""
Script to update donor and donation tables
Run this once to drop old tables and create new ones
"""
from app import create_app
from app.database import get_db

app = create_app()

with app.app_context():
    conn = get_db()
    cur = conn.cursor()
    
    try:
        print("Dropping old tables...")
        # Drop tables in correct order (donations first due to foreign key)
        cur.execute("DROP TABLE IF EXISTS donations CASCADE;")
        cur.execute("DROP TABLE IF EXISTS donors CASCADE;")
        
        print("Creating donor sequence and function...")
        cur.execute("""
            CREATE SEQUENCE IF NOT EXISTS donor_id_seq START 1 MAXVALUE 9999;
        """)
        
        cur.execute("""
            CREATE OR REPLACE FUNCTION generate_donor_id()
            RETURNS TEXT AS $$
            BEGIN
                RETURN 'don_' || LPAD(nextval('donor_id_seq')::TEXT, 4, '0');
            END;
            $$ LANGUAGE plpgsql;
        """)
        
        print("Creating donation sequence and function...")
        cur.execute("""
            CREATE SEQUENCE IF NOT EXISTS donation_id_seq START 1 MAXVALUE 9999;
        """)
        
        cur.execute("""
            CREATE OR REPLACE FUNCTION generate_donation_id()
            RETURNS TEXT AS $$
            BEGIN
                RETURN 'dona_' || LPAD(nextval('donation_id_seq')::TEXT,4,'0');
            END;
            $$ LANGUAGE plpgsql;
        """)
        
        print("Creating donors table...")
        cur.execute("""
            CREATE TABLE donors (
                donor_id VARCHAR(8) PRIMARY KEY DEFAULT generate_donor_id(),
                first_name VARCHAR(255) NOT NULL,
                last_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                organization VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)
        
        print("Creating donations table...")
        cur.execute("""
            CREATE TABLE donations (
                donation_id VARCHAR(9) PRIMARY KEY DEFAULT generate_donation_id(),
                donor_id VARCHAR(8) REFERENCES donors(donor_id) ON DELETE SET NULL,
                fundraiser_id VARCHAR(9) REFERENCES fundraiser(fundraiser_id) ON DELETE CASCADE,
                amount DECIMAL(10, 2) NOT NULL,
                message TEXT,
                is_anonymous BOOLEAN DEFAULT FALSE,
                hide_amount BOOLEAN DEFAULT FALSE,
                status VARCHAR(20) DEFAULT 'pending' CHECK (
                    status IN ('pending', 'completed', 'failed', 'cancelled')
                ),
                paymaya_transaction_id VARCHAR(255),
                paymaya_checkout_id VARCHAR(255),
                created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
            );
        """)
        
        print("Creating indexes...")
        cur.execute("CREATE INDEX idx_donations_donor ON donations(donor_id);")
        cur.execute("CREATE INDEX idx_donations_fundraiser ON donations(fundraiser_id);")
        cur.execute("CREATE INDEX idx_donations_status ON donations(status);")
        cur.execute("CREATE INDEX idx_donors_email ON donors(email);")
        
        conn.commit()
        print("\n✅ Success! Donor and donation tables have been updated!")
        print("You can now delete this script (update_donor_tables.py)")
        
    except Exception as e:
        conn.rollback()
        print(f"\n❌ Error: {e}")
    finally:
        cur.close()

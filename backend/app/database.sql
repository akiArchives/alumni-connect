-- Drop indexes first (if they exist)
DROP INDEX IF EXISTS idx_fundraiser_images_fundraiser_id;

DROP INDEX IF EXISTS idx_fundraiser_images_order;

DROP INDEX IF EXISTS idx_token_blocklist_jti;

DROP INDEX IF EXISTS idx_updates_fundraiser;

DROP INDEX IF EXISTS idx_update_images_update;

DROP INDEX IF EXISTS idx_donor_fundraiser;

-- Drop tables
DROP TABLE IF EXISTS users CASCADE;

DROP TABLE IF EXISTS fundraiser CASCADE;

DROP TABLE IF EXISTS token_blocklist CASCADE;

DROP TABLE IF EXISTS updates CASCADE;

DROP TABLE IF EXISTS update_images CASCADE;

DROP TABLE IF EXISTS donations CASCADE;

DROP TABLE IF EXISTS donors CASCADE;

DROP SEQUENCE IF EXISTS user_id_seq;

DROP SEQUENCE IF EXISTS fundraiser_id_seq;

DROP SEQUENCE IF EXISTS updates_id_seq;

DROP SEQUENCE IF EXISTS update_images_id_seq;

DROP SEQUENCE IF EXISTS donor_id_seq;

DROP SEQUENCE IF EXISTS donation_id_seq;

DROP SEQUENCE IF EXISTS fundraiser_images_id_seq CASCADE;

CREATE SEQUENCE fundraiser_images_id_seq START 1 MAXVALUE 999;

CREATE SEQUENCE donation_id_seq START 1 MAXVALUE 9999;

CREATE SEQUENCE user_id_seq START 1 INCREMENT 1 NO MINVALUE MAXVALUE 9999;

CREATE SEQUENCE donor_id_seq START 1 MAXVALUE 999;

CREATE SEQUENCE update_images_id_seq START 1 MAXVALUE 999;

CREATE SEQUENCE fundraiser_id_seq START 1 MAXVALUE 999;

CREATE SEQUENCE updates_id_seq START 1 MAXVALUE 999;

CREATE OR REPLACE FUNCTION generate_fundraiser_image_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'fimg_' || LPAD(nextval('fundraiser_images_id_seq')::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_donor_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'don_' || LPAD(nextval('donor_id_seq')::TEXT,4,'0');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_donation_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'dona_' || LPAD(nextval('donation_id_seq')::TEXT,4,'0');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_updates_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'upd_' || LPAD(nextval('updates_id_seq')::TEXT,4,'0');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_image_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'img_' || LPAD(nextval('update_images_id_seq')::TEXT,4,'0');
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_fund_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'fund_' || LPAD(nextval('fundraiser_id_seq')::TEXT,4,'0');
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS users (
    userID VARCHAR(5) PRIMARY KEY DEFAULT(
        'U' || TO_CHAR (
            nextval ('user_id_seq'),
            'FM0000'
        )
    ),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50),
    id_num VARCHAR(9) UNIQUE NOT NULL,
    year_grad INT NOT NULL,
    program_code VARCHAR(50),
    verified BOOLEAN DEFAULT FALSE,
    admin BOOLEAN NOT NULL DEFAULT FALSE,
    date_created TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS token_blocklist (
    id SERIAL PRIMARY KEY,
    jti VARCHAR(36) NOT NULL,
    type VARCHAR(16) NOT NULL,
    user_id VARCHAR(5) NOT NULL REFERENCES users (userID) ON DELETE CASCADE ON UPDATE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fundraiser (
    fundraiser_id VARCHAR(9) PRIMARY KEY DEFAULT generate_fund_id (),
    organizer_id VARCHAR(5) REFERENCES users (userID) ON DELETE CASCADE,
    organizer_first_name VARCHAR(100),
    organizer_last_name VARCHAR(100),
    title VARCHAR(256) NOT NULL,
    goal_money DECIMAL(10, 2) DEFAULT NULL,
    goal_date TIMESTAMP DEFAULT NULL,
    money_raised DECIMAL(10, 2) DEFAULT 0.00,
    fundraiser_status VARCHAR(20) DEFAULT 'active' CHECK (
        fundraiser_status IN ('active', 'completed')
    ),
    approval_status VARCHAR(20) DEFAULT 'unapproved' CHECK (
        approval_status IN ('approved', 'unapproved')
    ),
    description TEXT,
    image TEXT,
    time_created TIMESTAMP DEFAULT NOW(),
    CONSTRAINT one_goal CHECK (
        (
            goal_money IS NOT NULL
            AND goal_date IS NULL
        )
        OR (
            goal_money IS NULL
            AND goal_date IS NOT NULL
        )
    )
);

CREATE TABLE IF NOT EXISTS updates (
    update_id VARCHAR(8) PRIMARY KEY DEFAULT generate_updates_id (),
    fundraiser_id VARCHAR(9) REFERENCES fundraiser (fundraiser_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS update_images (
    image_id VARCHAR(8) PRIMARY KEY DEFAULT generate_image_id (),
    update_id VARCHAR(8) REFERENCES updates (update_id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    original_filename VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(100),
    display_order INTEGER DEFAULT 0,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Donors table: stores unique donor information
CREATE TABLE IF NOT EXISTS donors (
    donor_id VARCHAR(8) PRIMARY KEY DEFAULT generate_donor_id (),
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    organization VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Donations table: stores individual donation transactions
CREATE TABLE IF NOT EXISTS donations (
    donation_id VARCHAR(9) PRIMARY KEY DEFAULT generate_donation_id (),
    donor_id VARCHAR(8) REFERENCES donors (donor_id) ON DELETE SET NULL,
    fundraiser_id VARCHAR(9) REFERENCES fundraiser (fundraiser_id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    message TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    hide_amount BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (
        status IN (
            'pending',
            'completed',
            'failed',
            'cancelled'
        )
    ),
    paymaya_transaction_id VARCHAR(255),
    paymaya_checkout_id VARCHAR(255),
    paymaya_reference_number VARCHAR(36),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fundraiser_images (
    image_id VARCHAR(9) PRIMARY KEY DEFAULT generate_fundraiser_image_id (),
    fundraiser_id VARCHAR(9) NOT NULL REFERENCES fundraiser (fundraiser_id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    original_filename VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(100),
    display_order INTEGER DEFAULT 0,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Create index for faster queries`

CREATE INDEX idx_fundraiser_images_fundraiser_id ON fundraiser_images (fundraiser_id);

CREATE INDEX idx_fundraiser_images_order ON fundraiser_images (display_order);

CREATE INDEX idx_token_blocklist_jti ON token_blocklist (jti);

CREATE INDEX idx_updates_fundraiser ON updates (fundraiser_id);

CREATE INDEX idx_update_images_update ON update_images (update_id);

-- Indexes for donations and donors tables
CREATE INDEX idx_donations_donor ON donations (donor_id);

CREATE INDEX idx_donations_fundraiser ON donations (fundraiser_id);

CREATE INDEX idx_donations_status ON donations (status);

CREATE INDEX idx_donors_email ON donors (email);
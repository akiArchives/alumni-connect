DROP TABLE IF EXISTS fundraiser CASCADE;

DROP TABLE IF EXISTS users CASCADE;

DROP TABLE IF EXISTS token_blocklist CASCADE;

DROP SEQUENCE IF EXISTS user_id_seq;

DROP SEQUENCE IF EXISTS fundraiser_id_seq;

CREATE SEQUENCE user_id_seq START 1 INCREMENT 1 NO MINVALUE MAXVALUE 9999;

CREATE SEQUENCE fundraiser_id_seq START 1 MAXVALUE 999;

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
    verified BOOLEAN DEFAULT FALSE,
    admin BOOLEAN NOT NULL DEFAULT FALSE,
    date_created TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fundraiser (
    fundraiser_id TEXT PRIMARY KEY DEFAULT generate_fund_id (),
    organizer_id VARCHAR(256) REFERENCES users (userID),
    title VARCHAR(256) NOT NULL,
    goal_money DECIMAL(10, 2),
    goal_date TIMESTAMP,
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

CREATE TABLE IF NOT EXISTS token_blocklist (
    id SERIAL PRIMARY KEY,
    jti VARCHAR(36) NOT NULL,
    type VARCHAR(16) NOT NULL,
    user_id VARCHAR(5) NOT NULL REFERENCES users (userID) ON DELETE CASCADE ON UPDATE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_token_blocklist_jti ON token_blocklist (jti);
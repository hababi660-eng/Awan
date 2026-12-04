-- =========================================================================
-- DATABASE SCHEMA: Nee Tower Fight - AdMob 10% Revenue Share & Player Wallet
-- PostgreSQL / MySQL Compatible DDL
-- =========================================================================

-- 1. USERS & PLAYERS
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY, -- Firebase Auth UID or UUID
    callsign VARCHAR(64) NOT NULL DEFAULT 'Commander',
    email VARCHAR(255),
    auth_provider VARCHAR(32) NOT NULL DEFAULT 'guest', -- 'google', 'apple', 'facebook', 'guest'
    provider_id VARCHAR(128),
    total_gross_ad_revenue_usd NUMERIC(12, 6) NOT NULL DEFAULT 0.000000,
    total_earned_share_usd NUMERIC(12, 6) NOT NULL DEFAULT 0.000000, -- Lifetime 10%
    available_balance_usd NUMERIC(10, 4) NOT NULL DEFAULT 0.0000,
    pending_balance_usd NUMERIC(10, 4) NOT NULL DEFAULT 0.0000,
    total_withdrawn_usd NUMERIC(10, 4) NOT NULL DEFAULT 0.0000,
    is_flagged_anti_cheat BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_provider ON users(auth_provider, provider_id);

-- 2. AD IMPRESSIONS & COMPLETIONS (PLAYER-LINKED LOG)
CREATE TABLE IF NOT EXISTS ad_events (
    id VARCHAR(64) PRIMARY KEY, -- e.g. adevt_1711200000_abc123
    player_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id VARCHAR(64) NOT NULL,
    ad_format VARCHAR(32) NOT NULL, -- 'app_open', 'banner', 'interstitial', 'rewarded', 'rewarded_interstitial', 'native'
    ad_unit_id VARCHAR(128) NOT NULL, -- ca-app-pub-6199828614841979/...
    gross_revenue_usd NUMERIC(10, 6) NOT NULL, -- Gross generated ad value based on eCPM
    player_share_usd NUMERIC(10, 6) NOT NULL, -- Exactly 10% (REVENUE_SHARE_RATE = 0.10)
    reward_type VARCHAR(32), -- 'gold', 'life', 'bonus'
    reward_amount NUMERIC(10, 2),
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
    completed BOOLEAN NOT NULL DEFAULT TRUE,
    verification_hash VARCHAR(128) NOT NULL, -- Cryptographic anti-tamper token
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ad_events_player ON ad_events(player_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ad_events_format ON ad_events(format, status);
CREATE INDEX IF NOT EXISTS idx_ad_events_session ON ad_events(session_id);

-- 3. EARNINGS & FINANCIAL AUDIT LEDGER
CREATE TABLE IF NOT EXISTS earnings_ledger (
    id VARCHAR(64) PRIMARY KEY,
    player_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ad_event_id VARCHAR(64) REFERENCES ad_events(id) ON DELETE SET NULL,
    description VARCHAR(255) NOT NULL,
    ad_format VARCHAR(32),
    amount_gross_usd NUMERIC(10, 6) NOT NULL,
    amount_share_usd NUMERIC(10, 6) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'verified', 'paid'
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ledger_player ON earnings_ledger(player_id, created_at DESC);

-- 4. PAYOUT & WITHDRAWAL REQUESTS
CREATE TABLE IF NOT EXISTS payout_requests (
    id VARCHAR(64) PRIMARY KEY, -- e.g. payout_1711200000_xyz789
    player_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount_usd NUMERIC(10, 4) NOT NULL CHECK (amount_usd >= 5.00), -- $5.00 min threshold
    payout_method VARCHAR(32) NOT NULL, -- 'paypal', 'crypto_usdc', 'bank_wire', 'gift_card'
    destination_account VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'submitted', -- 'submitted', 'processing', 'completed', 'rejected'
    transaction_reference VARCHAR(128),
    rejection_reason TEXT,
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_payout_player ON payout_requests(player_id, status);

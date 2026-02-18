-- =====================================================
-- GigMatcher Initial Schema
-- Phase 1: Core Tables (Users, Workers, Customers)
-- =====================================================

-- 1. USERS TABLE (base table for all users)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    name TEXT,
    type TEXT NOT NULL CHECK (type IN ('worker', 'customer', 'admin')),
    fcm_token TEXT, -- for push notifications (later)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. WORKERS TABLE (extends users)
CREATE TABLE workers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    skills TEXT[] DEFAULT '{}', -- array of skills
    tools TEXT[] DEFAULT '{}', -- array of owned tools
    materials TEXT[] DEFAULT '{}', -- array of materials
    location GEOGRAPHY(POINT), -- GPS coordinates (PostGIS)
    pincode TEXT,
    rating DECIMAL(3,2) DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
    completed_jobs INT DEFAULT 0,
    availability BOOLEAN DEFAULT true,
    daily_capacity INT DEFAULT 3, -- max jobs per day
    profile_picture TEXT,
    verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verification_documents JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_active TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 3. CUSTOMERS TABLE (extends users)
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    location GEOGRAPHY(POINT),
    pincode TEXT,
    saved_addresses JSONB DEFAULT '[]', -- array of saved addresses
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- =====================================================
-- INDEXES (for performance)
-- =====================================================

-- User lookups
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_type ON users(type);

-- Worker lookups
CREATE INDEX idx_workers_user_id ON workers(user_id);
CREATE INDEX idx_workers_availability ON workers(availability);
CREATE INDEX idx_workers_location ON workers USING GIST(location); -- Geographic index
CREATE INDEX idx_workers_skills ON workers USING GIN(skills); -- Array search
CREATE INDEX idx_workers_tools ON workers USING GIN(tools);

-- Customer lookups
CREATE INDEX idx_customers_user_id ON customers(user_id);

-- =====================================================
-- TRIGGERS (auto-update timestamps)
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) - Basic Policies
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own data"
    ON users FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own data"
    ON users FOR UPDATE
    USING (auth.uid() = id);

-- Workers can view all worker profiles (for browsing)
CREATE POLICY "Anyone can view workers"
    ON workers FOR SELECT
    TO authenticated
    USING (true);

-- Workers can update only their own profile
CREATE POLICY "Workers can update own profile"
    ON workers FOR UPDATE
    USING (user_id = auth.uid());

-- Workers can insert their own profile
CREATE POLICY "Workers can insert own profile"
    ON workers FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- Customers can view all customers (for admin later)
CREATE POLICY "Customers can view all customers"
    ON customers FOR SELECT
    TO authenticated
    USING (true);

-- Customers can update only their own data
CREATE POLICY "Customers can update own data"
    ON customers FOR UPDATE
    USING (user_id = auth.uid());

-- Customers can insert their own profile
CREATE POLICY "Customers can insert own profile"
    ON customers FOR INSERT
    WITH CHECK (user_id = auth.uid());
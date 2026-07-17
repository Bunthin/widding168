-- Supabase SQL Schema for Wedding Guest Management

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Admins Table
CREATE TABLE admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed default admin
INSERT INTO admins (username, password) VALUES ('admin123', 'password123');

-- 2. Weddings Table
CREATE TABLE weddings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    host_username VARCHAR(255) UNIQUE NOT NULL,
    host_password VARCHAR(255) NOT NULL,
    khqr_img_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Guests Table
CREATE TABLE guests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wedding_id UUID NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    companions INT DEFAULT 0,
    relation_type VARCHAR(100),
    amount NUMERIC DEFAULT 0,
    note TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Row Level Security (RLS) Policies
-- Note: For this prototype, we are enabling RLS but allowing public access.
-- In a production environment, you should secure these endpoints with proper auth tokens.

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

-- Allow all operations for prototype purposes (Public Access)
CREATE POLICY "Allow public read/write on admins" ON admins FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write on weddings" ON weddings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write on guests" ON guests FOR ALL USING (true) WITH CHECK (true);

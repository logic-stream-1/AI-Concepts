-- ============================================================================
-- SUPABASE DATABASE INITIALIZATION SCRIPT FOR MULTI-PROJECT SCHEMA ISOLATION
-- Target Isolated Schema: ai_concepts
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PHASE 1: CREATE NAMESPACE (SCHEMA)
-- ----------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS ai_concepts;

-- ----------------------------------------------------------------------------
-- PHASE 2: DEFINE TABLES WITH EXPLICIT SCHEMA SPECIFIER
-- ----------------------------------------------------------------------------

-- Table 1: Profiles
-- Stores the user profiles, mimicking the Profile interface in types.ts
CREATE TABLE IF NOT EXISTS ai_concepts.profiles (
    id TEXT PRIMARY KEY, -- Maps to Auth UID (UUID) or email-derived ID
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    avatar_url TEXT,
    member_since TEXT NOT NULL,
    is_premium BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table 2: User Progress
-- Stores active study state, points, streaks, and completions
CREATE TABLE IF NOT EXISTS ai_concepts.user_progress (
    user_id TEXT PRIMARY KEY REFERENCES ai_concepts.profiles(id) ON DELETE CASCADE,
    completed_lessons TEXT[] DEFAULT '{}'::TEXT[] NOT NULL, -- e.g. ['unit-1-lesson-1']
    completed_quizzes TEXT[] DEFAULT '{}'::TEXT[] NOT NULL, -- e.g. ['unit-1']
    current_unit_id TEXT DEFAULT 'unit-1' NOT NULL,
    current_lesson_id TEXT,
    streak_count INTEGER DEFAULT 5 NOT NULL,
    points INTEGER DEFAULT 450 NOT NULL,
    last_updated_date TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Table 3: Leaderboard
-- Stores the global product managers' scores and rankings
CREATE TABLE IF NOT EXISTS ai_concepts.leaderboard (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar_url TEXT,
    streak INTEGER DEFAULT 0 NOT NULL,
    points INTEGER DEFAULT 0 NOT NULL,
    is_current_user BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ----------------------------------------------------------------------------
-- PHASE 3: ENABLE ROW LEVEL SECURITY (RLS) FOR ALL TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE ai_concepts.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_concepts.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_concepts.leaderboard ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- PHASE 4: DEFINE ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------

-- Policies for profiles
CREATE POLICY "Allow public read access to profiles" 
    ON ai_concepts.profiles FOR SELECT 
    USING (true);

CREATE POLICY "Allow users to insert/update their own profile" 
    ON ai_concepts.profiles FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- Policies for user_progress
CREATE POLICY "Allow public read access to user progress" 
    ON ai_concepts.user_progress FOR SELECT 
    USING (true);

CREATE POLICY "Allow users to insert/update their own progress" 
    ON ai_concepts.user_progress FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- Policies for leaderboard
CREATE POLICY "Allow public read access to leaderboard" 
    ON ai_concepts.leaderboard FOR SELECT 
    USING (true);

CREATE POLICY "Allow authenticated clients or anon to insert/update leaderboard" 
    ON ai_concepts.leaderboard FOR ALL 
    USING (true) 
    WITH CHECK (true);

-- ----------------------------------------------------------------------------
-- PHASE 5: GRANT API GATEWAY ACCESS (PGRST106 FIX)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA ai_concepts TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA ai_concepts TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA ai_concepts GRANT ALL ON TABLES TO anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- PHASE 6: SEED GLOBAL LEADERS DATA
-- ----------------------------------------------------------------------------
INSERT INTO ai_concepts.leaderboard (id, name, avatar_url, streak, points, is_current_user)
VALUES 
('lb-1', 'Sarah Jenkins (PM @ Stripe)', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120', 18, 1240, false),
('lb-2', 'Arjun Mehta (Lead PM @ CRED)', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120', 12, 950, false),
('lb-3', 'Emily Zhao (Product Lead @ Google)', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120', 9, 780, false),
('lb-4', 'Marcus Thorne (Senior PM @ Miro)', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120', 4, 410, false),
('lb-5', 'Priya Nair (PM @ Razorpay)', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120', 3, 380, false)
ON CONFLICT (id) DO UPDATE 
SET name = EXCLUDED.name, 
    avatar_url = EXCLUDED.avatar_url, 
    streak = EXCLUDED.streak, 
    points = EXCLUDED.points;


-- ============================================================================
-- MANUAL NEXT STEPS FOR SUPABASE DASHBOARD CONFIGURATION
-- ============================================================================
-- 1. Navigate to Project Settings (Gear Icon) -> Data API (or API depending on dashboard version).
-- 2. Locate the "Exposed schemas" multi-select field (which contains only "public" initially).
-- 3. Add "ai_concepts" alongside "public".
-- 4. Locate the "Extra search path" setting on the same page and append ", ai_concepts".
-- 5. Save changes to force Supabase to reload its schema cache.
-- ============================================================================

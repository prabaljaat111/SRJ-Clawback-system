-- ============================================================
-- SalesPulse Dashboard - Supabase Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── User Profiles ────────────────────────────────────────────────────────────
-- Extends Supabase auth.users with role and hierarchy info

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'team_leader', 'agent')),
  sheet_name    TEXT,        -- Must exactly match the name in the Google Sheet columns
  assigned_to   UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast hierarchy lookups
CREATE INDEX IF NOT EXISTS idx_user_profiles_role        ON public.user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_assigned_to ON public.user_profiles(assigned_to);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── Row Level Security ───────────────────────────────────────────────────────

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Admins can do everything
CREATE POLICY "Admin full access"
  ON public.user_profiles
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can read their own profile
CREATE POLICY "Users read own profile"
  ON public.user_profiles
  FOR SELECT
  USING (id = auth.uid());

-- Managers can read profiles of their direct reports and their agents
CREATE POLICY "Managers read team"
  ON public.user_profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles AS me
      WHERE me.id = auth.uid()
        AND me.role = 'manager'
        AND (
          -- Direct TL reports
          public.user_profiles.assigned_to = me.id
          OR
          -- Agents under those TLs
          public.user_profiles.assigned_to IN (
            SELECT id FROM public.user_profiles WHERE assigned_to = me.id
          )
        )
    )
  );

-- Team Leaders can read their assigned agents
CREATE POLICY "TLs read agents"
  ON public.user_profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles AS me
      WHERE me.id = auth.uid()
        AND me.role = 'team_leader'
        AND public.user_profiles.assigned_to = me.id
    )
  );

-- ─── Helper: get current user role ───────────────────────────────────────────

CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.user_profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

-- ─── Sample data (optional — remove in production) ────────────────────────────
-- After creating auth users via Supabase dashboard or Edge Function,
-- insert their profiles like this:
--
-- INSERT INTO public.user_profiles (id, email, full_name, role, sheet_name, assigned_to)
-- VALUES
--   ('<auth_user_id>', 'admin@company.com', 'Admin User',    'admin',       NULL,          NULL),
--   ('<auth_user_id>', 'arun@company.com',  'Arun Joshi',    'manager',     'Arun Joshi',  NULL),
--   ('<auth_user_id>', 'sanjay@company.com','Sanjay Mehta',  'team_leader', 'Sanjay Mehta','<arun_id>'),
--   ('<auth_user_id>', 'rahul@company.com', 'Rahul Sharma',  'agent',       'Rahul Sharma','<sanjay_id>');

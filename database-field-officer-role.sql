-- ================================================
-- FIELD OFFICER ROLE FOR MOBILE APP
-- ================================================
-- This script adds the field_officer role for mobile app users
-- Field officers have READ-ONLY access to case information
-- Used by litigation officers on court circuits
-- ================================================

-- Add field_officer role to any existing role enums
-- (This assumes you have a role column in profiles table)

-- Example: Create a field officer user
-- Step 1: Create user in Supabase Auth dashboard with email/password
-- Step 2: Get the user UUID from Auth
-- Step 3: Run this INSERT with the user's UUID

-- Template for creating field officer:
/*
INSERT INTO public.profiles (id, email, full_name, role)
VALUES (
  'USER_UUID_FROM_AUTH',  -- Replace with actual UUID
  'officer@lands.gov.pg',  -- Replace with actual email
  'Field Officer Name',    -- Replace with actual name
  'field_officer'
);
*/

-- ================================================
-- UPDATE RLS POLICIES FOR READ-ONLY ACCESS
-- ================================================

-- Ensure field officers can SELECT from all tables but not INSERT/UPDATE/DELETE

-- Cases table - Read only
DROP POLICY IF EXISTS "field_officer_read_cases" ON cases;
CREATE POLICY "field_officer_read_cases" ON cases
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('field_officer', 'auditor', 'director', 'legal_officer', 'admin')
    )
  );

-- Parties table - Read only
DROP POLICY IF EXISTS "field_officer_read_parties" ON parties;
CREATE POLICY "field_officer_read_parties" ON parties
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('field_officer', 'auditor', 'director', 'legal_officer', 'admin')
    )
  );

-- Documents table - Read only
DROP POLICY IF EXISTS "field_officer_read_documents" ON documents;
CREATE POLICY "field_officer_read_documents" ON documents
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('field_officer', 'auditor', 'director', 'legal_officer', 'admin')
    )
  );

-- Tasks table - Read only
DROP POLICY IF EXISTS "field_officer_read_tasks" ON tasks;
CREATE POLICY "field_officer_read_tasks" ON tasks
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('field_officer', 'auditor', 'director', 'legal_officer', 'admin')
    )
  );

-- Events table - Read only
DROP POLICY IF EXISTS "field_officer_read_events" ON events;
CREATE POLICY "field_officer_read_events" ON events
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('field_officer', 'auditor', 'director', 'legal_officer', 'admin')
    )
  );

-- Land parcels table - Read only
DROP POLICY IF EXISTS "field_officer_read_land_parcels" ON land_parcels;
CREATE POLICY "field_officer_read_land_parcels" ON land_parcels
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('field_officer', 'auditor', 'director', 'survey_officer', 'legal_officer', 'admin')
    )
  );

-- Profiles table - Users can read their own profile
DROP POLICY IF EXISTS "field_officer_read_own_profile" ON profiles;
CREATE POLICY "field_officer_read_own_profile" ON profiles
  FOR SELECT
  USING (id = auth.uid());

-- ================================================
-- PREVENT WRITE ACCESS FOR READ-ONLY ROLES
-- ================================================

-- Ensure field officers CANNOT insert, update, or delete
-- (Only SELECT policies above apply to them)

-- These policies explicitly deny write access for read-only roles
-- They complement the SELECT-only policies above

-- If you have existing INSERT/UPDATE/DELETE policies, make sure they exclude:
-- 'field_officer', 'auditor', 'director'

-- Example: Only legal_officer, admin, registrar can insert cases
DROP POLICY IF EXISTS "authorized_insert_cases" ON cases;
CREATE POLICY "authorized_insert_cases" ON cases
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'legal_officer', 'registrar')
    )
  );

-- Example: Only legal_officer, admin can update cases
DROP POLICY IF EXISTS "authorized_update_cases" ON cases;
CREATE POLICY "authorized_update_cases" ON cases
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'legal_officer')
    )
  );

-- ================================================
-- VERIFICATION QUERIES
-- ================================================

-- Run these to verify setup:

-- 1. Check all user roles
-- SELECT id, email, full_name, role FROM profiles ORDER BY role;

-- 2. Verify field officer can read cases (run as field officer)
-- SELECT COUNT(*) FROM cases;

-- 3. Verify field officer cannot insert (should fail)
-- INSERT INTO cases (case_number, title) VALUES ('TEST', 'Test'); -- Should fail

-- ================================================
-- EXAMPLE: CREATE MULTIPLE FIELD OFFICERS
-- ================================================

/*
-- Officer 1
INSERT INTO public.profiles (id, email, full_name, role, phone)
VALUES (
  'uuid-1-from-auth',
  'officer1@lands.gov.pg',
  'John Smith',
  'field_officer',
  '+675 XXX XXXX'
);

-- Officer 2
INSERT INTO public.profiles (id, email, full_name, role, phone)
VALUES (
  'uuid-2-from-auth',
  'officer2@lands.gov.pg',
  'Mary Johnson',
  'field_officer',
  '+675 XXX XXXX'
);

-- Officer 3
INSERT INTO public.profiles (id, email, full_name, role, phone)
VALUES (
  'uuid-3-from-auth',
  'officer3@lands.gov.pg',
  'Peter Williams',
  'field_officer',
  '+675 XXX XXXX'
);
*/

-- ================================================
-- NOTES
-- ================================================
-- 1. Always create users in Supabase Auth FIRST, then add to profiles
-- 2. Field officers can SELECT but not INSERT/UPDATE/DELETE
-- 3. Mobile app will check role and show "Read-Only" banner
-- 4. Data is cached locally on mobile device for offline access
-- 5. Security: RLS ensures field officers only have read permissions
-- ================================================

-- Complete! Field officer role is now configured.

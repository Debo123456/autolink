-- Setup Super Admin Script
-- Run this script to promote a user to super admin
-- Replace 'USER_EMAIL_HERE' with the actual email of the user you want to make super admin

-- First, find the user ID by email
-- You'll need to replace 'USER_EMAIL_HERE' with the actual email
-- This is a template - you need to manually update it

-- Example usage:
-- 1. Find the user ID:
-- SELECT id FROM auth.users WHERE email = 'admin@yourdomain.com';

-- 2. Update the profile role:
-- UPDATE profiles SET role = 'super_admin' WHERE id = 'USER_ID_FROM_STEP_1';

-- Or use this function to promote by email (requires service role key):
-- SELECT promote_user_to_super_admin('admin@yourdomain.com');

-- Function to promote user to super admin by email
CREATE OR REPLACE FUNCTION promote_user_to_super_admin(user_email text)
RETURNS boolean AS $$
DECLARE
  user_id uuid;
BEGIN
  -- Find user by email
  SELECT id INTO user_id FROM auth.users WHERE email = user_email;
  
  IF user_id IS NULL THEN
    RAISE EXCEPTION 'User with email % not found', user_email;
  END IF;
  
  -- Update profile role
  UPDATE profiles SET role = 'super_admin' WHERE id = user_id;
  
  IF FOUND THEN
    RAISE NOTICE 'User % promoted to super admin successfully', user_email;
    RETURN TRUE;
  ELSE
    RAISE EXCEPTION 'Failed to promote user %', user_email;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Instructions for manual setup:
-- 1. Sign up a user account normally through the app
-- 2. Note their email address
-- 3. Run this SQL in Supabase SQL Editor:
--    SELECT promote_user_to_super_admin('their-email@example.com');
-- 4. That user will now be a super admin and can promote other users

-- Alternative manual method:
-- 1. Find the user ID:
-- SELECT id, email FROM auth.users WHERE email = 'their-email@example.com';
-- 
-- 2. Update their profile:
-- UPDATE profiles SET role = 'super_admin' WHERE id = 'USER_ID_FROM_STEP_1';

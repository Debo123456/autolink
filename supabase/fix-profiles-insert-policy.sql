-- Fix missing INSERT policy for profiles table
-- Run this in your Supabase SQL editor

-- Add the missing INSERT policy for profiles
CREATE POLICY "profiles_insert_own" ON profiles 
FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Verify the policy was created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies 
WHERE tablename = 'profiles'
ORDER BY policyname;

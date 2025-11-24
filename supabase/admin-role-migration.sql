-- Add role column to profiles table
ALTER TABLE profiles ADD COLUMN role text DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin'));

-- Create index for better performance
CREATE INDEX idx_profiles_role ON profiles(role);

-- Update existing profiles to have 'user' role (this is the default)
UPDATE profiles SET role = 'user' WHERE role IS NULL;

-- Create a function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = user_id 
    AND role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to check if user is super admin
CREATE OR REPLACE FUNCTION is_super_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = user_id 
    AND role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update RLS policies to use role-based checks
-- Drop existing admin policies
DROP POLICY IF EXISTS "social_media_posts_read_admin" ON social_media_posts;
DROP POLICY IF EXISTS "social_media_posts_write_admin" ON social_media_posts;

-- Create new role-based policies for social media posts
CREATE POLICY "social_media_posts_read_admin" ON social_media_posts 
  FOR SELECT USING (is_admin(auth.uid()));

CREATE POLICY "social_media_posts_write_admin" ON social_media_posts 
  FOR ALL USING (is_admin(auth.uid()));

-- Create admin management policies for profiles
CREATE POLICY "profiles_read_admin" ON profiles 
  FOR SELECT USING (is_admin(auth.uid()) OR auth.uid() = id);

CREATE POLICY "profiles_update_admin" ON profiles 
  FOR UPDATE USING (is_admin(auth.uid()) OR auth.uid() = id);

-- Create super admin policies for role management
CREATE POLICY "profiles_role_management" ON profiles 
  FOR UPDATE USING (is_super_admin(auth.uid()));

-- Create a view for admin users
CREATE VIEW admin_users AS
SELECT 
  id,
  display_name,
  avatar_url,
  parish,
  role,
  created_at
FROM profiles 
WHERE role IN ('admin', 'super_admin');

-- Grant access to admin users view
GRANT SELECT ON admin_users TO authenticated;

-- Create a function to promote user to admin (super admin only)
CREATE OR REPLACE FUNCTION promote_to_admin(target_user_id uuid, new_role text DEFAULT 'admin')
RETURNS boolean AS $$
BEGIN
  -- Check if current user is super admin
  IF NOT is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Only super admins can promote users to admin';
  END IF;
  
  -- Validate role
  IF new_role NOT IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION 'Invalid role. Must be admin or super_admin';
  END IF;
  
  -- Update user role
  UPDATE profiles 
  SET role = new_role 
  WHERE id = target_user_id;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to demote admin (super admin only)
CREATE OR REPLACE FUNCTION demote_admin(target_user_id uuid)
RETURNS boolean AS $$
BEGIN
  -- Check if current user is super admin
  IF NOT is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Only super admins can demote admins';
  END IF;
  
  -- Don't allow demoting yourself
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Cannot demote yourself';
  END IF;
  
  -- Update user role to user
  UPDATE profiles 
  SET role = 'user' 
  WHERE id = target_user_id AND role IN ('admin', 'super_admin');
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

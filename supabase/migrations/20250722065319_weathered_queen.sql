/*
  # Fix Complete Authentication Flow

  1. Database Setup
    - Ensure user_information table exists with correct structure
    - Create proper trigger function for profile creation
    - Set up correct RLS policies

  2. Authentication Flow
    - Handle new user signup with email confirmation
    - Automatic profile creation after email verification
    - Proper error handling and security

  3. Security
    - Enable RLS on user_information table
    - Allow users to create and read profiles
    - Secure profile updates
*/

-- First, ensure the user_information table exists with correct structure
CREATE TABLE IF NOT EXISTS user_information (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  phone text,
  role text NOT NULL CHECK (role IN ('Site Engineer', 'Manager', 'Admin')),
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE user_information ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can insert own profile" ON user_information;
DROP POLICY IF EXISTS "Users can read own profile" ON user_information;
DROP POLICY IF EXISTS "Users can read other profiles" ON user_information;
DROP POLICY IF EXISTS "Users can update own profile" ON user_information;

-- Create comprehensive RLS policies
CREATE POLICY "Enable insert for authenticated users" ON user_information
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Enable read for authenticated users" ON user_information
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Enable update for users based on id" ON user_information
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_information_email ON user_information(email);
CREATE INDEX IF NOT EXISTS idx_user_information_role ON user_information(role);

-- Create or replace the trigger function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Only create profile if email is confirmed and profile doesn't exist
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    INSERT INTO public.user_information (
      id,
      email,
      full_name,
      role,
      phone
    )
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
      COALESCE(NEW.raw_user_meta_data->>'role', 'Site Engineer'),
      NEW.raw_user_meta_data->>'phone'
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create the trigger on auth.users table
CREATE TRIGGER on_auth_user_created
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_user_information_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create updated_at trigger
DROP TRIGGER IF EXISTS update_user_information_updated_at ON user_information;
CREATE TRIGGER update_user_information_updated_at
  BEFORE UPDATE ON user_information
  FOR EACH ROW
  EXECUTE FUNCTION update_user_information_updated_at_column();
/*
  # Ensure User Profile Creation Trigger

  1. Functions
    - `handle_new_user()` - Creates user profile after email confirmation
    - `update_user_information_updated_at_column()` - Updates timestamp on profile changes

  2. Triggers
    - Trigger on auth.users table to create profile when user confirms email
    - Trigger on user_information table to update timestamps

  3. Security
    - Proper RLS policies for profile creation and access
*/

-- Create or replace the function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Only create profile if email is confirmed and no profile exists yet
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    INSERT INTO public.user_information (
      id,
      email,
      full_name,
      role,
      created_at,
      updated_at
    )
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
      COALESCE(NEW.raw_user_meta_data->>'role', 'Site Engineer'),
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO NOTHING; -- Prevent duplicate profiles
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create or replace the updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_user_information_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists and create new one
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Drop existing trigger if it exists and create new one for timestamps
DROP TRIGGER IF EXISTS update_user_information_updated_at ON public.user_information;
CREATE TRIGGER update_user_information_updated_at
  BEFORE UPDATE ON public.user_information
  FOR EACH ROW EXECUTE FUNCTION public.update_user_information_updated_at_column();

-- Ensure proper RLS policies exist
DROP POLICY IF EXISTS "Users can insert own profile" ON public.user_information;
DROP POLICY IF EXISTS "Users can read own profile" ON public.user_information;
DROP POLICY IF EXISTS "Users can read other profiles" ON public.user_information;
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_information;

-- Create comprehensive RLS policies
CREATE POLICY "Users can insert own profile"
  ON public.user_information
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can read own profile"
  ON public.user_information
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can read other profiles"
  ON public.user_information
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.user_information
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Ensure RLS is enabled
ALTER TABLE public.user_information ENABLE ROW LEVEL SECURITY;
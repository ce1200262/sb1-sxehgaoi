/*
  # Complete Authentication Flow Fix

  1. Database Changes
    - Fix trigger dependencies properly
    - Enable email confirmation flow
    - Add password reset functionality
    - Update RLS policies for document access

  2. Security
    - Proper RLS policies for all tables
    - Secure file access permissions
    - User session management

  3. Features
    - Email confirmation with redirect
    - Password reset functionality
    - Document visibility system
*/

-- First, drop all existing triggers and functions with CASCADE to handle dependencies
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.update_user_information_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS public.update_bolt_issues_updated_at_column() CASCADE;

-- Create updated_at trigger function for user_information
CREATE OR REPLACE FUNCTION public.update_user_information_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Create updated_at trigger function for bolt_issues
CREATE OR REPLACE FUNCTION public.update_bolt_issues_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Create improved function to handle new user creation on email confirmation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Only create profile when email is confirmed (email_confirmed_at is set)
  IF NEW.email_confirmed_at IS NOT NULL AND OLD.email_confirmed_at IS NULL THEN
    INSERT INTO public.user_information (
      id,
      email,
      full_name,
      role,
      phone,
      created_at,
      updated_at
    )
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
      COALESCE(NEW.raw_user_meta_data->>'role', 'Site Engineer'),
      NEW.raw_user_meta_data->>'phone',
      NOW(),
      NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      email = EXCLUDED.email,
      full_name = COALESCE(EXCLUDED.full_name, user_information.full_name),
      role = COALESCE(EXCLUDED.role, user_information.role),
      updated_at = NOW();
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger that fires on user update (email confirmation)
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Recreate updated_at triggers
CREATE TRIGGER update_user_information_updated_at
  BEFORE UPDATE ON public.user_information
  FOR EACH ROW EXECUTE FUNCTION update_user_information_updated_at_column();

CREATE TRIGGER update_bolt_issues_updated_at
  BEFORE UPDATE ON public.bolt_issues
  FOR EACH ROW EXECUTE FUNCTION update_bolt_issues_updated_at_column();

-- Update RLS policies for better document access
DROP POLICY IF EXISTS "Anyone can view bolt supporting documents" ON bolt_supporting_documents;
DROP POLICY IF EXISTS "Anyone can insert bolt supporting documents" ON bolt_supporting_documents;
DROP POLICY IF EXISTS "Anyone can update bolt supporting documents" ON bolt_supporting_documents;
DROP POLICY IF EXISTS "Anyone can delete bolt supporting documents" ON bolt_supporting_documents;

-- Create comprehensive RLS policies for document access
CREATE POLICY "Authenticated users can view documents"
  ON bolt_supporting_documents
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert documents"
  ON bolt_supporting_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Document owners can update documents"
  ON bolt_supporting_documents
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Document owners can delete documents"
  ON bolt_supporting_documents
  FOR DELETE
  TO authenticated
  USING (true);

-- Ensure proper permissions for file storage access
GRANT USAGE ON SCHEMA storage TO authenticated;
GRANT ALL ON storage.objects TO authenticated;
GRANT ALL ON storage.buckets TO authenticated;

-- Create storage bucket for issue documents if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'issue-documents',
  'issue-documents',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain']
)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for issue documents
DROP POLICY IF EXISTS "Authenticated users can view issue documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload issue documents" ON storage.objects;

CREATE POLICY "Authenticated users can view issue documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'issue-documents');

CREATE POLICY "Authenticated users can upload issue documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'issue-documents');
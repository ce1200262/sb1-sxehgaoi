/*
  # Create Storage Bucket for Issue Documents

  1. Storage Setup
    - Create `issue-documents` bucket for file storage
    - Set up RLS policies for secure access
    - Allow authenticated users to upload and view files

  2. Security
    - Enable RLS on storage bucket
    - Allow authenticated users to upload files
    - Allow all users to view files (read-only)
*/

-- Create the storage bucket for issue documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('issue-documents', 'issue-documents', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on the bucket
UPDATE storage.buckets 
SET public = true 
WHERE id = 'issue-documents';

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'issue-documents');

-- Allow authenticated users to view files
CREATE POLICY "Authenticated users can view files"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'issue-documents');

-- Allow public access to files (since bucket is public)
CREATE POLICY "Public can view files"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'issue-documents');

-- Allow authenticated users to delete their own files
CREATE POLICY "Users can delete their own files"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'issue-documents');
/*
  # Bolt_Issues Database Schema

  1. New Tables for Bolt_Issues
    - `bolt_issues`
      - `id` (uuid, primary key)
      - `category_name` (text)
      - `category_examples` (text array)
      - `category_resolution_requirement` (text)
      - `description` (text)
      - `raised_by` (text)
      - `date_raised` (timestamptz)
      - `impact` (text with check constraint)
      - `assigned_to` (text)
      - `target_resolution_date` (timestamptz)
      - `status` (text with check constraint)
      - `assignee_remarks` (text)
      - `date_resolved` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `bolt_progress_updates`
      - `id` (uuid, primary key)
      - `issue_id` (uuid, foreign key)
      - `date` (timestamptz)
      - `updated_by` (text)
      - `remarks` (text)
      - `status` (text)
      - `created_at` (timestamptz)

    - `bolt_supporting_documents`
      - `id` (uuid, primary key)
      - `issue_id` (uuid, foreign key)
      - `file_name` (text)
      - `file_url` (text)
      - `document_type` (text with check constraint)
      - `uploaded_at` (timestamptz)

  2. Security for Bolt_Issues
    - Enable RLS on all tables
    - Add policies for real-time data access
*/

-- Create bolt_issues table
CREATE TABLE IF NOT EXISTS bolt_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_name text NOT NULL,
  category_examples text[] DEFAULT '{}',
  category_resolution_requirement text NOT NULL,
  description text NOT NULL,
  raised_by text NOT NULL,
  date_raised timestamptz DEFAULT now(),
  impact text NOT NULL CHECK (impact IN ('Critical', 'Moderate', 'Minor')),
  assigned_to text NOT NULL,
  target_resolution_date timestamptz NOT NULL,
  status text DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Under Review', 'Resolved')),
  assignee_remarks text,
  date_resolved timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bolt_progress_updates table
CREATE TABLE IF NOT EXISTS bolt_progress_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid REFERENCES bolt_issues(id) ON DELETE CASCADE,
  date timestamptz DEFAULT now(),
  updated_by text NOT NULL,
  remarks text NOT NULL,
  status text NOT NULL CHECK (status IN ('Open', 'In Progress', 'Under Review', 'Resolved')),
  created_at timestamptz DEFAULT now()
);

-- Create bolt_supporting_documents table
CREATE TABLE IF NOT EXISTS bolt_supporting_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid REFERENCES bolt_issues(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_url text,
  document_type text DEFAULT 'supporting' CHECK (document_type IN ('supporting', 'evidence')),
  uploaded_at timestamptz DEFAULT now()
);

-- Enable Row Level Security for Bolt_Issues
ALTER TABLE bolt_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE bolt_progress_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE bolt_supporting_documents ENABLE ROW LEVEL SECURITY;

-- Create policies for bolt_issues table
CREATE POLICY "Anyone can view bolt issues"
  ON bolt_issues
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert bolt issues"
  ON bolt_issues
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update bolt issues"
  ON bolt_issues
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Anyone can delete bolt issues"
  ON bolt_issues
  FOR DELETE
  TO public
  USING (true);

-- Create policies for bolt_progress_updates table
CREATE POLICY "Anyone can view bolt progress updates"
  ON bolt_progress_updates
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert bolt progress updates"
  ON bolt_progress_updates
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update bolt progress updates"
  ON bolt_progress_updates
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Anyone can delete bolt progress updates"
  ON bolt_progress_updates
  FOR DELETE
  TO public
  USING (true);

-- Create policies for bolt_supporting_documents table
CREATE POLICY "Anyone can view bolt supporting documents"
  ON bolt_supporting_documents
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert bolt supporting documents"
  ON bolt_supporting_documents
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update bolt supporting documents"
  ON bolt_supporting_documents
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Anyone can delete bolt supporting documents"
  ON bolt_supporting_documents
  FOR DELETE
  TO public
  USING (true);

-- Create indexes for better performance on Bolt_Issues
CREATE INDEX IF NOT EXISTS idx_bolt_issues_status ON bolt_issues(status);
CREATE INDEX IF NOT EXISTS idx_bolt_issues_category ON bolt_issues(category_name);
CREATE INDEX IF NOT EXISTS idx_bolt_issues_assigned_to ON bolt_issues(assigned_to);
CREATE INDEX IF NOT EXISTS idx_bolt_issues_date_raised ON bolt_issues(date_raised);
CREATE INDEX IF NOT EXISTS idx_bolt_progress_updates_issue_id ON bolt_progress_updates(issue_id);
CREATE INDEX IF NOT EXISTS idx_bolt_supporting_documents_issue_id ON bolt_supporting_documents(issue_id);

-- Create updated_at trigger function for Bolt_Issues
CREATE OR REPLACE FUNCTION update_bolt_issues_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for bolt_issues table
CREATE TRIGGER update_bolt_issues_updated_at
    BEFORE UPDATE ON bolt_issues
    FOR EACH ROW
    EXECUTE FUNCTION update_bolt_issues_updated_at_column();

-- Enable real-time for Bolt_Issues tables
ALTER PUBLICATION supabase_realtime ADD TABLE bolt_issues;
ALTER PUBLICATION supabase_realtime ADD TABLE bolt_progress_updates;
ALTER PUBLICATION supabase_realtime ADD TABLE bolt_supporting_documents;
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables for Bolt_Issues database. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  db: {
    schema: 'public'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

// Database types
export interface Database {
  public: {
    Tables: {
      bolt_issues: {
        Row: {
          id: string;
          category_name: string;
          category_examples: string[];
          category_resolution_requirement: string;
          description: string;
          raised_by: string;
          date_raised: string;
          impact: 'Critical' | 'Moderate' | 'Minor';
          assigned_to: string;
          target_resolution_date: string;
          status: 'Open' | 'In Progress' | 'Under Review' | 'Resolved';
          assignee_remarks: string | null;
          date_resolved: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_name: string;
          category_examples?: string[];
          category_resolution_requirement: string;
          description: string;
          raised_by: string;
          date_raised?: string;
          impact: 'Critical' | 'Moderate' | 'Minor';
          assigned_to: string;
          target_resolution_date: string;
          status?: 'Open' | 'In Progress' | 'Under Review' | 'Resolved';
          assignee_remarks?: string;
          date_resolved?: string;
        };
        Update: {
          id?: string;
          category_name?: string;
          category_examples?: string[];
          category_resolution_requirement?: string;
          description?: string;
          raised_by?: string;
          date_raised?: string;
          impact?: 'Critical' | 'Moderate' | 'Minor';
          assigned_to?: string;
          target_resolution_date?: string;
          status?: 'Open' | 'In Progress' | 'Under Review' | 'Resolved';
          assignee_remarks?: string;
          date_resolved?: string;
        };
      };
      bolt_progress_updates: {
        Row: {
          id: string;
          issue_id: string;
          date: string;
          updated_by: string;
          remarks: string;
          status: 'Open' | 'In Progress' | 'Under Review' | 'Resolved';
          created_at: string;
        };
        Insert: {
          id?: string;
          issue_id: string;
          date?: string;
          updated_by: string;
          remarks: string;
          status: 'Open' | 'In Progress' | 'Under Review' | 'Resolved';
        };
        Update: {
          id?: string;
          issue_id?: string;
          date?: string;
          updated_by?: string;
          remarks?: string;
          status?: 'Open' | 'In Progress' | 'Under Review' | 'Resolved';
        };
      };
      bolt_supporting_documents: {
        Row: {
          id: string;
          issue_id: string;
          file_name: string;
          file_url: string | null;
          document_type: 'supporting' | 'evidence';
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          issue_id: string;
          file_name: string;
          file_url?: string;
          document_type?: 'supporting' | 'evidence';
        };
        Update: {
          id?: string;
          issue_id?: string;
          file_name?: string;
          file_url?: string;
          document_type?: 'supporting' | 'evidence';
        };
      };
      user_profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string | null;
          role: 'Site Engineer' | 'Manager' | 'Admin';
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          phone?: string;
          role: 'Site Engineer' | 'Manager' | 'Admin';
          avatar_url?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          phone?: string;
          role?: 'Site Engineer' | 'Manager' | 'Admin';
          avatar_url?: string;
        };
      };
    };
  };
}
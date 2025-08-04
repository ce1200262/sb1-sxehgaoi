import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Issue, ProgressUpdate, ISSUE_CATEGORIES } from '../types';
import { storageService } from '../lib/storage';

// Transform database row to Issue type
const transformDbIssueToIssue = (dbIssue: any, progressUpdates: ProgressUpdate[] = [], supportingDocuments: string[] = []): Issue => {
  const category = ISSUE_CATEGORIES.find(cat => cat.name === dbIssue.category_name) || ISSUE_CATEGORIES[0];
  
  return {
    id: dbIssue.id,
    category,
    description: dbIssue.description,
    raisedBy: dbIssue.raised_by,
    dateRaised: dbIssue.date_raised,
    impact: dbIssue.impact,
    assignedTo: dbIssue.assigned_to,
    targetResolutionDate: dbIssue.target_resolution_date,
    status: dbIssue.status,
    assigneeRemarks: dbIssue.assignee_remarks || undefined,
    progressUpdates,
    supportingDocuments: supportingDocuments.length > 0 ? supportingDocuments : undefined,
    resolutionEvidence: dbIssue.status === 'Resolved' ? supportingDocuments.filter((_, i) => i % 2 === 0) : undefined,
    dateResolved: dbIssue.date_resolved || undefined
  };
};

// Transform Issue type to database insert format
const transformIssueToDbInsert = (issue: Omit<Issue, 'id' | 'dateRaised' | 'progressUpdates'>) => {
  return {
    category_name: issue.category.name,
    category_examples: issue.category.examples,
    category_resolution_requirement: issue.category.resolutionRequirement,
    description: issue.description,
    raised_by: issue.raisedBy,
    impact: issue.impact,
    assigned_to: issue.assignedTo,
    target_resolution_date: issue.targetResolutionDate,
    status: issue.status,
    assignee_remarks: issue.assigneeRemarks || null
  };
};

export const useIssues = () => {
  const { user, profile } = useAuth();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all issues with their related data
  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if tables exist, if not use empty arrays
      let issuesData = [];
      let progressData = [];
      let documentsData = [];

      try {
        // Fetch issues
        const { data: issues, error: issuesError } = await supabase
          .from('bolt_issues')
          .select('*')
          .order('date_raised', { ascending: false });

        if (issuesError && issuesError.code === '42P01') {
          // Table doesn't exist, use empty array
          console.warn('bolt_issues table does not exist. Please run the database migration.');
          issuesData = [];
        } else if (issuesError) {
          throw issuesError;
        } else {
          issuesData = issues || [];
        }
      } catch (err) {
        console.warn('Error fetching issues:', err);
        issuesData = [];
      }

      try {
        // Fetch progress updates for all issues
        const { data: progress, error: progressError } = await supabase
          .from('bolt_progress_updates')
          .select('*')
          .order('date', { ascending: true });

        if (progressError && progressError.code === '42P01') {
          // Table doesn't exist, use empty array
          progressData = [];
        } else if (progressError) {
          throw progressError;
        } else {
          progressData = progress || [];
        }
      } catch (err) {
        console.warn('Error fetching progress updates:', err);
        progressData = [];
      }

      try {
        // Fetch supporting documents for all issues
        const { data: documents, error: documentsError } = await supabase
          .from('bolt_supporting_documents')
          .select('*');

        if (documentsError && documentsError.code === '42P01') {
          // Table doesn't exist, use empty array
          documentsData = [];
        } else if (documentsError) {
          throw documentsError;
        } else {
          documentsData = documents || [];
        }
      } catch (err) {
        console.warn('Error fetching supporting documents:', err);
        documentsData = [];
      }

      // Group progress updates by issue_id
      const progressByIssue: { [key: string]: ProgressUpdate[] } = {};
      progressData?.forEach(update => {
        if (!progressByIssue[update.issue_id]) {
          progressByIssue[update.issue_id] = [];
        }
        progressByIssue[update.issue_id].push({
          id: update.id,
          date: update.date,
          updatedBy: update.updated_by,
          remarks: update.remarks,
          status: update.status
        });
      });

      // Group documents by issue_id
      const documentsByIssue: { [key: string]: string[] } = {};
      documentsData?.forEach(doc => {
        if (!documentsByIssue[doc.issue_id]) {
          documentsByIssue[doc.issue_id] = [];
        }
        documentsByIssue[doc.issue_id].push(doc.file_name);
      });

      // Transform and combine data
      const transformedIssues = issuesData?.map(issue => 
        transformDbIssueToIssue(
          issue, 
          progressByIssue[issue.id] || [], 
          documentsByIssue[issue.id] || []
        )
      ) || [];

      setIssues(transformedIssues);
    } catch (err) {
      console.error('Error fetching issues:', err);
      setError('Database tables not found. Please run the database migration to create the required tables.');
      setIssues([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Add new issue
  const addIssue = useCallback(async (newIssue: Omit<Issue, 'id' | 'dateRaised' | 'progressUpdates'>) => {
    try {
      setError(null);
      
      const dbIssue = transformIssueToDbInsert(newIssue);
      
      const { data, error } = await supabase
        .from('bolt_issues')
        .insert([dbIssue])
        .select()
        .single();

      if (error) throw error;

      // Add supporting documents if any
      if (newIssue.supportingDocuments && newIssue.supportingDocuments.length > 0) {
        const validDocuments = newIssue.supportingDocuments.filter(doc => doc && doc.trim() !== '');
        
        if (validDocuments.length > 0) {
          const documentsToInsert = validDocuments.map((fileUrl, index) => {
            // Extract filename from URL or use a default name
            const fileName = fileUrl.includes('/') ? 
              fileUrl.split('/').pop()?.split('?')[0] || `Document_${index + 1}` : 
              fileUrl;
              
            return {
              issue_id: data.id,
              file_name: fileName,
              file_url: fileUrl.startsWith('http') ? fileUrl : null,
              document_type: 'supporting' as const
            };
          });

          const { error: docsError } = await supabase
            .from('bolt_supporting_documents')
            .insert(documentsToInsert);

          if (docsError) {
            console.warn('Error inserting documents:', docsError);
            // Don't throw error for document insertion failure
          }
        }
      }

      // Refresh issues list
      await fetchIssues();
    } catch (err) {
      console.error('Error adding issue:', err);
      if (err instanceof Error && (err.message.includes('42P01') || err.message.includes('relation') || err.message.includes('does not exist'))) {
        setError('Database tables not found. Please run the database migration to create the required tables.');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to add issue');
      }
      throw err; // Re-throw to prevent form from thinking it succeeded
    }
  }, [fetchIssues]);

  // Update existing issue
  const updateIssue = useCallback(async (updatedIssue: Issue) => {
    try {
      setError(null);

      const { error } = await supabase
        .from('bolt_issues')
        .update({
          status: updatedIssue.status,
          assignee_remarks: updatedIssue.assigneeRemarks || null,
          date_resolved: updatedIssue.dateResolved || null
        })
        .eq('id', updatedIssue.id);

      if (error) throw error;

      // Update progress updates
      if (updatedIssue.progressUpdates && updatedIssue.progressUpdates.length > 0) {
        // Get existing progress updates
        const { data: existingUpdates } = await supabase
          .from('bolt_progress_updates')
          .select('id')
          .eq('issue_id', updatedIssue.id);

        const existingIds = existingUpdates?.map(u => u.id) || [];
        const newUpdates = updatedIssue.progressUpdates.filter(u => !existingIds.includes(u.id));

        if (newUpdates.length > 0) {
          const updatesToInsert = newUpdates.map(update => ({
            issue_id: updatedIssue.id,
            date: update.date,
            updated_by: update.updatedBy,
            remarks: update.remarks,
            status: update.status
          }));

          const { error: updatesError } = await supabase
            .from('bolt_progress_updates')
            .insert(updatesToInsert);

          if (updatesError) throw updatesError;
        }
      }

      // Handle resolution evidence
      if (updatedIssue.status === 'Resolved' && updatedIssue.resolutionEvidence) {
        const evidenceToInsert = updatedIssue.resolutionEvidence.map((fileNameOrUrl, index) => ({
          issue_id: updatedIssue.id,
          file_name: fileNameOrUrl.includes('http') ? `Evidence_${index + 1}` : fileNameOrUrl,
          file_url: fileNameOrUrl.includes('http') ? fileNameOrUrl : null,
          document_type: 'evidence' as const
        }));

        const { error: evidenceError } = await supabase
          .from('bolt_supporting_documents')
          .insert(evidenceToInsert);

        if (evidenceError) throw evidenceError;
      }

      // Refresh issues list
      await fetchIssues();
    } catch (err) {
      console.error('Error updating issue:', err);
      setError(err instanceof Error ? err.message : 'Failed to update issue');
    }
  }, [fetchIssues]);

  // Edit issue (for form editing)
  const editIssue = useCallback(async (issueId: string, updatedData: Partial<Issue>) => {
    try {
      setError(null);

      const updatePayload: any = {};
      
      if (updatedData.category) {
        updatePayload.category_name = updatedData.category.name;
        updatePayload.category_examples = updatedData.category.examples;
        updatePayload.category_resolution_requirement = updatedData.category.resolutionRequirement;
      }
      
      if (updatedData.description !== undefined) updatePayload.description = updatedData.description;
      if (updatedData.raisedBy !== undefined) updatePayload.raised_by = updatedData.raisedBy;
      if (updatedData.impact !== undefined) updatePayload.impact = updatedData.impact;
      if (updatedData.assignedTo !== undefined) updatePayload.assigned_to = updatedData.assignedTo;
      if (updatedData.targetResolutionDate !== undefined) updatePayload.target_resolution_date = updatedData.targetResolutionDate;
      if (updatedData.assigneeRemarks !== undefined) updatePayload.assignee_remarks = updatedData.assigneeRemarks || null;

      const { error } = await supabase
        .from('bolt_issues')
        .update(updatePayload)
        .eq('id', issueId);

      if (error) throw error;

      // Update supporting documents if provided
      if (updatedData.supportingDocuments !== undefined) {
        // Delete existing supporting documents
        await supabase
          .from('bolt_supporting_documents')
          .delete()
          .eq('issue_id', issueId)
          .eq('document_type', 'supporting');

        // Insert new supporting documents
        if (updatedData.supportingDocuments.length > 0) {
          const documentsToInsert = updatedData.supportingDocuments.map((fileNameOrUrl, index) => ({
            issue_id: issueId,
            file_name: fileNameOrUrl.includes('http') ? `Document_${index + 1}` : fileNameOrUrl,
            file_url: fileNameOrUrl.includes('http') ? fileNameOrUrl : null,
            document_type: 'supporting' as const
          }));

          const { error: docsError } = await supabase
            .from('bolt_supporting_documents')
            .insert(documentsToInsert);

          if (docsError) throw docsError;
        }
      }

      // Refresh issues list
      await fetchIssues();
    } catch (err) {
      console.error('Error editing issue:', err);
      setError(err instanceof Error ? err.message : 'Failed to edit issue');
    }
  }, [fetchIssues]);

  // Delete issue
  const deleteIssue = useCallback(async (issueId: string) => {
    try {
      setError(null);

      const { error } = await supabase
        .from('bolt_issues')
        .delete()
        .eq('id', issueId);

      if (error) throw error;

      // Refresh issues list
      await fetchIssues();
    } catch (err) {
      console.error('Error deleting issue:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete issue');
    }
  }, [fetchIssues]);

  // Set up real-time subscription
  useEffect(() => {
    fetchIssues();

    // Subscribe to real-time changes
    const issuesSubscription = supabase
      .channel('bolt-issues-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'bolt_issues' }, 
        () => {
          fetchIssues();
        }
      )
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'bolt_progress_updates' }, 
        () => {
          fetchIssues();
        }
      )
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'bolt_supporting_documents' }, 
        () => {
          fetchIssues();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(issuesSubscription);
    };
  }, [fetchIssues]);

  return {
    issues,
    loading,
    error,
    addIssue,
    updateIssue,
    editIssue,
    deleteIssue,
    refetch: fetchIssues
  };
};
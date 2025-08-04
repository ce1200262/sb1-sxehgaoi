export interface Issue {
  id: string;
  category: IssueCategory;
  description: string;
  raisedBy: string;
  dateRaised: string;
  impact: 'Critical' | 'Moderate' | 'Minor';
  assignedTo: string;
  targetResolutionDate: string;
  status: 'Open' | 'In Progress' | 'Under Review' | 'Resolved';
  assigneeRemarks?: string;
  supportingDocuments?: string[];
  progressUpdates: ProgressUpdate[];
  resolutionEvidence?: string[];
  dateResolved?: string;
}

export interface ProgressUpdate {
  id: string;
  date: string;
  updatedBy: string;
  remarks: string;
  status: Issue['status'];
}

export interface IssueCategory {
  name: string;
  examples: string[];
  resolutionRequirement: string;
}

export const ISSUE_CATEGORIES: IssueCategory[] = [
  {
    name: 'Material Procurement Delay',
    examples: ['PO pending', 'Vendor delay', 'Logistics'],
    resolutionRequirement: 'PO copy / Challan / Bill Uploaded'
  },
  {
    name: 'Material Quality Test Delay',
    examples: ['Lab delay', 'Sample rejection', 'Retest'],
    resolutionRequirement: 'Approved Test Report Uploaded'
  },
  {
    name: 'Client Change Order',
    examples: ['Revised drawing', 'Scope addition'],
    resolutionRequirement: 'Approved Drawing / MOM Uploaded'
  },
  {
    name: 'Site Execution Delay',
    examples: ['Labour shortage', 'Equipment breakdown'],
    resolutionRequirement: 'Relevant document or photo proof'
  },
  {
    name: 'Payment-Related Hold-up',
    examples: ['Pending bills', 'Payment approval delay'],
    resolutionRequirement: 'Relevant document or photo proof'
  },
  {
    name: 'Others',
    examples: ['Any miscellaneous issue'],
    resolutionRequirement: 'Relevant document or photo proof'
  }
];

export const ASSIGNEE_OPTIONS = [
  'Procurement Team',
  'QA/QC Team',
  'Project Manager',
  'Design Team / Architect',
  'Client POC'
]
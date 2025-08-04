import React, { useState } from 'react';
import { ArrowLeft, Calendar, User, Clock, CheckCircle, Upload, X, MessageSquare, AlertTriangle } from 'lucide-react';
import { Issue, ProgressUpdate } from '../types';
import { DocumentViewer } from './DocumentViewer';

interface IssueDetailProps {
  issue: Issue;
  onBack: () => void;
  onUpdateIssue: (issue: Issue) => void;
}

export const IssueDetail: React.FC<IssueDetailProps> = ({ issue, onBack, onUpdateIssue }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    status: issue.status,
    remarks: '',
    documents: [] as string[]
  });
  const [isResolving, setIsResolving] = useState(false);
  const [resolutionForm, setResolutionForm] = useState({
    evidence: [] as string[]
  });

  const handleStatusUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newUpdate: ProgressUpdate = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      updatedBy: 'Current User', // In a real app, this would be the logged-in user
      remarks: updateForm.remarks,
      status: updateForm.status
    };

    const updatedIssue = {
      ...issue,
      status: updateForm.status,
      progressUpdates: [...issue.progressUpdates, newUpdate]
    };

    onUpdateIssue(updatedIssue);
    setIsUpdating(false);
    setUpdateForm({ status: updateForm.status, remarks: '', documents: [] });
  };

  const handleResolution = (e: React.FormEvent) => {
    e.preventDefault();
    
    const resolvedIssue = {
      ...issue,
      status: 'Resolved' as const,
      resolutionEvidence: resolutionForm.evidence,
      dateResolved: new Date().toISOString(),
      progressUpdates: [
        ...issue.progressUpdates,
        {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          updatedBy: 'Current User',
          remarks: 'Issue resolved with evidence uploaded',
          status: 'Resolved' as const
        }
      ]
    };

    onUpdateIssue(resolvedIssue);
    setIsResolving(false);
    setResolutionForm({ evidence: [] });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'update' | 'resolution') => {
    const files = Array.from(e.target.files || []);
    const fileNames = files.map(file => file.name);
    
    if (type === 'update') {
      setUpdateForm(prev => ({
        ...prev,
        documents: [...prev.documents, ...fileNames]
      }));
    } else {
      setResolutionForm(prev => ({
        ...prev,
        evidence: [...prev.evidence, ...fileNames]
      }));
    }
  };

  const removeDocument = (index: number, type: 'update' | 'resolution') => {
    if (type === 'update') {
      setUpdateForm(prev => ({
        ...prev,
        documents: prev.documents.filter((_, i) => i !== index)
      }));
    } else {
      setResolutionForm(prev => ({
        ...prev,
        evidence: prev.evidence.filter((_, i) => i !== index)
      }));
    }
  };

  const getStatusColor = (status: Issue['status']) => {
    switch (status) {
      case 'Open': return 'bg-red-100 text-red-800';
      case 'In Progress': return 'bg-yellow-100 text-yellow-800';
      case 'Under Review': return 'bg-blue-100 text-blue-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getImpactColor = (impact: Issue['impact']) => {
    switch (impact) {
      case 'Critical': return 'text-red-600';
      case 'Moderate': return 'text-yellow-600';
      case 'Minor': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOverdue = () => {
    if (issue.status === 'Resolved') return false;
    const target = new Date(issue.targetResolutionDate);
    const now = new Date();
    return target < now;
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Issues</span>
            </button>
            <div className="flex items-center space-x-4">
              {issue.status !== 'Resolved' && (
                <>
                  <button
                    onClick={() => setIsUpdating(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Update Status
                  </button>
                  <button
                    onClick={() => setIsResolving(true)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Resolve Issue
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4 mb-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(issue.status)}`}>
              {issue.status}
            </span>
            <span className={`text-sm font-medium ${getImpactColor(issue.impact)} flex items-center`}>
              <AlertTriangle className="w-4 h-4 mr-1" />
              {issue.impact} Impact
            </span>
            <span className="text-sm text-gray-500">
              {issue.category.name}
            </span>
            {isOverdue() && (
              <span className="text-sm text-red-600 font-medium">
                OVERDUE
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {issue.description}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">Raised by:</span>
              <span className="font-medium">{issue.raisedBy}</span>
            </div>
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">Assigned to:</span>
              <span className="font-medium">{issue.assignedTo}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">Raised:</span>
              <span className="font-medium">{formatDate(issue.dateRaised)}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">Target:</span>
              <span className={`font-medium ${isOverdue() ? 'text-red-600' : ''}`}>
                {formatDate(issue.targetResolutionDate)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Issue Details</h2>
            
            {issue.assigneeRemarks && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Assignee Remarks</h3>
                <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">
                  {issue.assigneeRemarks}
                </p>
              </div>
            )}

            {issue.supportingDocuments && issue.supportingDocuments.length > 0 && (
              <div className="mb-4">
                <DocumentViewer
                  documents={issue.supportingDocuments}
                  issueId={issue.id}
                  title="Supporting Documents"
                />
              </div>
            )}

            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-2">Resolution Requirement</h3>
              <p className="text-sm text-blue-800">
                {issue.category.resolutionRequirement}
              </p>
            </div>
          </div>

          {/* Progress Timeline */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Progress Timeline</h2>
            
            <div className="space-y-4">
              {/* Initial Issue */}
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">Issue Raised</span>
                    <span className="text-xs text-gray-500">{formatDate(issue.dateRaised)}</span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Issue raised by {issue.raisedBy} and assigned to {issue.assignedTo}
                  </p>
                </div>
              </div>

              {/* Progress Updates */}
              {issue.progressUpdates.map((update, index) => (
                <div key={update.id} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-yellow-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">Status Updated</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(update.status)}`}>
                        {update.status}
                      </span>
                      <span className="text-xs text-gray-500">{formatDate(update.date)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      Updated by {update.updatedBy}
                    </p>
                    {update.remarks && (
                      <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        {update.remarks}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {/* Resolution */}
              {issue.status === 'Resolved' && issue.dateResolved && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">Issue Resolved</span>
                      <span className="text-xs text-gray-500">{formatDate(issue.dateResolved)}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      Issue marked as resolved with evidence uploaded
                    </p>
                    {issue.resolutionEvidence && issue.resolutionEvidence.length > 0 && (
                      <div className="mt-3">
                        <DocumentViewer
                          documents={issue.resolutionEvidence}
                          issueId={issue.id}
                          title="Resolution Evidence"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            
            <div className="space-y-3">
              <div className="text-sm">
                <span className="text-gray-600">Current Status:</span>
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                  {issue.status}
                </span>
              </div>
              
              <div className="text-sm">
                <span className="text-gray-600">Days Since Raised:</span>
                <span className="ml-2 font-medium">
                  {Math.ceil((new Date().getTime() - new Date(issue.dateRaised).getTime()) / (1000 * 60 * 60 * 24))}
                </span>
              </div>
              
              <div className="text-sm">
                <span className="text-gray-600">Days to Target:</span>
                <span className={`ml-2 font-medium ${isOverdue() ? 'text-red-600' : ''}`}>
                  {Math.ceil((new Date(issue.targetResolutionDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}
                </span>
              </div>
            </div>
          </div>

          {/* Category Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Category Information</h2>
            
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Category:</p>
                <p className="text-sm text-gray-600">{issue.category.name}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700">Typical Examples:</p>
                <ul className="text-sm text-gray-600 mt-1">
                  {issue.category.examples.map((example, index) => (
                    <li key={index} className="flex items-center space-x-2">
                      <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Update Modal */}
      {isUpdating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Update Issue Status</h3>
                <button
                  onClick={() => setIsUpdating(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleStatusUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Status
                  </label>
                  <select
                    value={updateForm.status}
                    onChange={(e) => setUpdateForm(prev => ({ ...prev, status: e.target.value as Issue['status'] }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Update Remarks
                  </label>
                  <textarea
                    value={updateForm.remarks}
                    onChange={(e) => setUpdateForm(prev => ({ ...prev, remarks: e.target.value }))}
                    rows={3}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe the progress or changes..."
                    required
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsUpdating(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Update Status
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Resolution Modal */}
      {isResolving && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Resolve Issue</h3>
                <button
                  onClick={() => setIsResolving(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>Required Evidence:</strong> {issue.category.resolutionRequirement}
                </p>
              </div>

              <form onSubmit={handleResolution} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Evidence *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                    <div className="text-center">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <label className="text-sm text-blue-600 hover:text-blue-800 cursor-pointer">
                        Browse files
                        <input
                          type="file"
                          multiple
                          onChange={(e) => handleFileUpload(e, 'resolution')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {resolutionForm.evidence.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {resolutionForm.evidence.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <span className="text-sm text-gray-600">{file}</span>
                          <button
                            type="button"
                            onClick={() => removeDocument(index, 'resolution')}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsResolving(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resolutionForm.evidence.length === 0}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Resolve Issue
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
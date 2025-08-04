import React, { useState } from 'react';
import { Search, Filter, Eye, Clock, CheckCircle, AlertCircle, ArrowUp, ArrowDown, Edit, Trash2, MoreVertical, AlertTriangle } from 'lucide-react';
import { Issue } from '../types';

interface IssueListProps {
  issues: Issue[];
  loading?: boolean;
  error?: string | null;
  onIssueClick: (issue: Issue) => void;
  onEditIssue: (issue: Issue) => void;
  onDeleteIssue: (issueId: string) => void;
}

export const IssueList: React.FC<IssueListProps> = ({ issues, loading, error, onIssueClick, onEditIssue, onDeleteIssue }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [impactFilter, setImpactFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'dateRaised' | 'targetResolutionDate'>('dateRaised');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         issue.raisedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         issue.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || issue.category.name === categoryFilter;
    const matchesImpact = impactFilter === 'All' || issue.impact === impactFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesImpact;
  });

  const sortedIssues = [...filteredIssues].sort((a, b) => {
    const aValue = new Date(a[sortBy]).getTime();
    const bValue = new Date(b[sortBy]).getTime();
    return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
  });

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

  const getStatusIcon = (status: Issue['status']) => {
    switch (status) {
      case 'Open': return <AlertCircle className="w-4 h-4" />;
      case 'In Progress': return <Clock className="w-4 h-4" />;
      case 'Under Review': return <Eye className="w-4 h-4" />;
      case 'Resolved': return <CheckCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isDueSoon = (targetDate: string) => {
    const target = new Date(targetDate);
    const now = new Date();
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  };

  const isOverdue = (targetDate: string, status: Issue['status']) => {
    if (status === 'Resolved') return false;
    const target = new Date(targetDate);
    const now = new Date();
    return target < now;
  };

  const categories = [...new Set(issues.map(issue => issue.category.name))];

  const handleActionClick = (e: React.MouseEvent, issueId: string) => {
    e.stopPropagation();
    setActiveDropdown(activeDropdown === issueId ? null : issueId);
  };

  const handleEdit = (e: React.MouseEvent, issue: Issue) => {
    e.stopPropagation();
    setActiveDropdown(null);
    onEditIssue(issue);
  };

  const handleDeleteClick = (e: React.MouseEvent, issueId: string) => {
    e.stopPropagation();
    setActiveDropdown(null);
    setShowDeleteConfirm(issueId);
  };

  const confirmDelete = (issueId: string) => {
    onDeleteIssue(issueId);
    setShowDeleteConfirm(null);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading issues...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <h3 className="text-red-800 font-medium">Error Loading Issues</h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Issues ({sortedIssues.length})</h2>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search issues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-4 mb-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">Filters:</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Under Review">Under Review</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="All">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={impactFilter}
            onChange={(e) => setImpactFilter(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="All">All Impact</option>
            <option value="Critical">Critical</option>
            <option value="Moderate">Moderate</option>
            <option value="Minor">Minor</option>
          </select>

          <div className="flex items-center space-x-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'dateRaised' | 'targetResolutionDate')}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="dateRaised">Date Raised</option>
              <option value="targetResolutionDate">Target Date</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {sortOrder === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        {sortedIssues.map((issue) => (
          <div
            key={issue.id}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex items-start justify-between" onClick={() => onIssueClick(issue)}>
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                    {getStatusIcon(issue.status)}
                    <span className="ml-1">{issue.status}</span>
                  </span>
                  <span className={`text-sm font-medium ${getImpactColor(issue.impact)}`}>
                    {issue.impact}
                  </span>
                  <span className="text-xs text-gray-500">
                    {issue.category.name}
                  </span>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {issue.description}
                </h3>
                
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>Raised by: <span className="font-medium">{issue.raisedBy}</span></span>
                  <span>•</span>
                  <span>Assigned to: <span className="font-medium">{issue.assignedTo}</span></span>
                  <span>•</span>
                  <span>Raised: {formatDate(issue.dateRaised)}</span>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="text-right">
                <div className={`text-sm font-medium ${
                  isOverdue(issue.targetResolutionDate, issue.status) ? 'text-red-600' :
                  isDueSoon(issue.targetResolutionDate) ? 'text-yellow-600' : 'text-gray-600'
                }`}>
                  Target: {formatDate(issue.targetResolutionDate)}
                </div>
                {isOverdue(issue.targetResolutionDate, issue.status) && (
                  <div className="text-xs text-red-600 mt-1">Overdue</div>
                )}
                {isDueSoon(issue.targetResolutionDate) && !isOverdue(issue.targetResolutionDate, issue.status) && (
                  <div className="text-xs text-yellow-600 mt-1">Due Soon</div>
                )}
                <div className="text-xs text-gray-500 mt-1">
                  {issue.progressUpdates.length} updates
                </div>
                {issue.supportingDocuments && issue.supportingDocuments.length > 0 && (
                  <div className="text-xs text-blue-600 mt-1">
                    {issue.supportingDocuments.length} document{issue.supportingDocuments.length !== 1 ? 's' : ''} attached
                  </div>
                )}
                </div>
                
                {/* Actions Dropdown */}
                <div className="relative">
                  <button
                    onClick={(e) => handleActionClick(e, issue.id)}
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  
                  {activeDropdown === issue.id && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                      <button
                        onClick={(e) => handleEdit(e, issue)}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit Issue</span>
                      </button>
                      <button
                        onClick={(e) => handleDeleteClick(e, issue.id)}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete Issue</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {sortedIssues.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No issues found</h3>
          <p className="text-gray-600">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete Issue</h3>
                  <p className="text-sm text-gray-600">This action cannot be undone.</p>
                </div>
              </div>
              
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete this issue? All progress updates and associated data will be permanently removed.
              </p>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => confirmDelete(showDeleteConfirm)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete Issue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
import React from 'react';
import { BarChart3, Clock, CheckCircle, AlertCircle, Users, TrendingUp, AlertTriangle, Upload } from 'lucide-react';
import { Issue } from '../types';

interface DashboardProps {
  issues: Issue[];
  loading?: boolean;
  error?: string | null;
}

export const Dashboard: React.FC<DashboardProps> = ({ issues, loading, error }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <h3 className="text-red-800 font-medium">Error Loading Dashboard</h3>
        </div>
        <p className="text-red-700 mt-2">{error}</p>
      </div>
    );
  }

  const getStatusCounts = () => {
    const counts = {
      Open: issues.filter(i => i.status === 'Open').length,
      'In Progress': issues.filter(i => i.status === 'In Progress').length,
      'Under Review': issues.filter(i => i.status === 'Under Review').length,
      Resolved: issues.filter(i => i.status === 'Resolved').length
    };
    return counts;
  };

  const getCategoryCounts = () => {
    const counts: { [key: string]: number } = {};
    issues.forEach(issue => {
      counts[issue.category.name] = (counts[issue.category.name] || 0) + 1;
    });
    return counts;
  };

  const getImpactCounts = () => {
    const counts = {
      Critical: issues.filter(i => i.impact === 'Critical').length,
      Moderate: issues.filter(i => i.impact === 'Moderate').length,
      Minor: issues.filter(i => i.impact === 'Minor').length
    };
    return counts;
  };

  const getAverageResolutionTime = () => {
    const resolvedIssues = issues.filter(i => i.status === 'Resolved' && i.dateResolved);
    if (resolvedIssues.length === 0) return 0;
    
    const totalDays = resolvedIssues.reduce((sum, issue) => {
      const raised = new Date(issue.dateRaised);
      const resolved = new Date(issue.dateResolved!);
      const days = Math.ceil((resolved.getTime() - raised.getTime()) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0);
    
    return Math.round(totalDays / resolvedIssues.length);
  };

  const getTotalDocuments = () => {
    return issues.reduce((total, issue) => {
      const supportingDocs = issue.supportingDocuments?.length || 0;
      const evidenceDocs = issue.resolutionEvidence?.length || 0;
      return total + supportingDocs + evidenceDocs;
    }, 0);
  };

  const statusCounts = getStatusCounts();
  const categoryCounts = getCategoryCounts();
  const impactCounts = getImpactCounts();
  const avgResolutionTime = getAverageResolutionTime();
  const totalDocuments = getTotalDocuments();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Issue Reporting Dashboard</h1>
        <p className="text-gray-600">Monitor and resolve project issues in a timely and efficient manner</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-m font-medium text-gray-600">Total Issues</p>
              <p className="text-2xl font-bold text-gray-900">{issues.length}</p>
            </div>
            <BarChart3 className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-m font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts.Resolved}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-m font-medium text-gray-600">In Progress</p>
              <p className="text-2xl font-bold text-gray-900">{statusCounts['In Progress']}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-m font-medium text-gray-600">Critical Issues</p>
              <p className="text-2xl font-bold text-gray-900">{impactCounts.Critical}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-m font-medium text-gray-600">Total Documents</p>
              <p className="text-2xl font-bold text-gray-900">{totalDocuments}</p>
            </div>
            <Upload className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          <div className="space-y-3">
            {Object.entries(statusCounts).map(([status, count]) => {
              const percentage = issues.length > 0 ? (count / issues.length) * 100 : 0;
              const colorClass = {
                'Open': 'bg-red-500',
                'In Progress': 'bg-yellow-500',
                'Under Review': 'bg-blue-500',
                'Resolved': 'bg-green-500'
              }[status];

              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded ${colorClass}`}></div>
                    <span className="text-sm font-medium text-gray-700">{status}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${colorClass}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-8">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Issues by Category</h3>
          <div className="space-y-3">
            {Object.entries(categoryCounts).map(([category, count]) => {
              const percentage = issues.length > 0 ? (count / issues.length) * 100 : 0;
              
              return (
                <div key={category} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-4 h-4 rounded bg-indigo-500"></div>
                    <span className="text-sm font-medium text-gray-700 truncate">{category}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-indigo-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm text-gray-600 w-8">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Average Resolution Time</h3>
            <TrendingUp className="w-6 h-6 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{avgResolutionTime} days</p>
          <p className="text-sm text-gray-600 mt-2">Based on resolved issues</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Impact Analysis</h3>
            <Users className="w-6 h-6 text-blue-500" />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Critical:</span>
              <span className="text-sm font-medium text-red-600">{impactCounts.Critical}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Moderate:</span>
              <span className="text-sm font-medium text-yellow-600">{impactCounts.Moderate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Minor:</span>
              <span className="text-sm font-medium text-green-600">{impactCounts.Minor}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
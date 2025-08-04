import React, { useState } from 'react';
import { Plus, Home, List, BarChart3, AlertTriangle } from 'lucide-react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LandingPage } from './components/LandingPage';
import { LoginForm } from './components/auth/LoginForm';
import { SignupForm } from './components/auth/SignupForm';
import { ProfileSetup } from './components/auth/ProfileSetup';
import { EmailConfirmationPage } from './components/auth/EmailConfirmationPage';
import { ResetPasswordPage } from './components/auth/ResetPasswordPage';
import { UserMenu } from './components/UserMenu';
import { Dashboard } from './components/Dashboard';
import { IssueForm } from './components/IssueForm';
import { IssueList } from './components/IssueList';
import { IssueDetail } from './components/IssueDetail';
import { useIssues } from './hooks/useIssues';
import { Issue } from './types';

type AuthView = 'login' | 'signup';
type View = 'dashboard' | 'issues' | 'create' | 'detail';

const AuthenticatedApp: React.FC = () => {
  const { user, profile, loading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const { issues, loading: issuesLoading, error, addIssue, updateIssue, editIssue, deleteIssue } = useIssues();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
      </div>
    );
  }

  // Show profile setup if user exists but no profile
  if (user && !profile) {
    return <ProfileSetup />;
  }

  const handleCreateIssue = (issueData: Omit<Issue, 'id' | 'dateRaised' | 'progressUpdates'>) => {
    if (editingIssue) {
      editIssue(editingIssue.id, issueData);
      setEditingIssue(null);
    } else {
      addIssue(issueData);
    }
    setCurrentView('issues');
  };

  const handleIssueClick = (issue: Issue) => {
    setSelectedIssue(issue);
    setCurrentView('detail');
  };

  const handleBackFromDetail = () => {
    setSelectedIssue(null);
    setCurrentView('issues');
  };

  const handleUpdateIssue = (updatedIssue: Issue) => {
    updateIssue(updatedIssue);
    setSelectedIssue(updatedIssue);
  };

  const handleEditIssue = (issue: Issue) => {
    setEditingIssue(issue);
    setCurrentView('create');
  };

  const handleDeleteIssue = (issueId: string) => {
    deleteIssue(issueId);
    // If we're viewing the deleted issue, go back to issues list
    if (selectedIssue?.id === issueId) {
      setSelectedIssue(null);
      setCurrentView('issues');
    }
  };

  const handleCancelForm = () => {
    setEditingIssue(null);
    setCurrentView('issues');
  };
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard issues={issues} loading={issuesLoading} error={error} />;
      case 'issues':
        return (
          <IssueList 
            issues={issues} 
            loading={issuesLoading}
            error={error}
            onIssueClick={handleIssueClick}
            onEditIssue={handleEditIssue}
            onDeleteIssue={handleDeleteIssue}
          />
        );
      case 'create':
        return (
          <IssueForm
            onSubmit={handleCreateIssue}
            onCancel={handleCancelForm}
            editingIssue={editingIssue}
          />
        );
      case 'detail':
        return selectedIssue ? (
          <IssueDetail
            issue={selectedIssue}
            onBack={handleBackFromDetail}
            onUpdateIssue={handleUpdateIssue}
          />
        ) : null;
      default:
        return <Dashboard issues={issues} />;
    }
  };

  const getPageTitle = () => {
    switch (currentView) {
      case 'dashboard':
        return 'Dashboard';
      case 'issues':
        return 'All Issues';
      case 'create':
        return editingIssue ? 'Edit Issue' : 'Create New Issue';
      case 'detail':
        return 'Issue Details';
      default:
        return 'Dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">Project Issues</h1>
              </div>
              <div className="hidden md:flex items-center space-x-1">
                <span className="text-gray-400">•</span>
                <span className="text-sm text-gray-600">{getPageTitle()}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <UserMenu />
              <button
                onClick={() => setCurrentView('create')}
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>New Issue</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 text-sm font-medium transition-colors ${
                currentView === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Dashboard</span>
            </button>
            
            <button
              onClick={() => setCurrentView('issues')}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 text-sm font-medium transition-colors ${
                currentView === 'issues' || currentView === 'detail'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <List className="w-4 h-4" />
              <span>Issues</span>
              <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                {issues.length}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
};

const UnauthenticatedApp: React.FC = () => {
  const [authView, setAuthView] = useState<AuthView>('login');
  const [showLanding, setShowLanding] = useState(true);

  // Check if we're on a special auth page
  const path = window.location.pathname;
  const searchParams = new URLSearchParams(window.location.search);
  
  // Handle email confirmation
  if (path === '/email-confirmation' || searchParams.has('type')) {
    return <EmailConfirmationPage />;
  }
  
  // Handle password reset
  if (path === '/reset-password') {
    return <ResetPasswordPage />;
  }
  
  // Show landing page by default
  if (showLanding) {
    return <LandingPage onGetStarted={() => setShowLanding(false)} />;
  }
  if (authView === 'signup') {
    return (
      <SignupForm 
        onSwitchToLogin={() => setAuthView('login')}
      />
    );
  }

  return (
    <LoginForm 
      onSwitchToSignup={() => setAuthView('signup')}
    />
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading...</span>
      </div>
    );
  }

  return user ? <AuthenticatedApp /> : <UnauthenticatedApp />;
};
export default App;
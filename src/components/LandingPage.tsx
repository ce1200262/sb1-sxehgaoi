import React from 'react';
import { 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  Users, 
  FileText, 
  BarChart3, 
  Shield, 
  Zap,
  Target,
  AlertTriangle,
  Upload,
  Eye,
  MessageSquare,
  TrendingUp
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const features = [
    {
      icon: <AlertTriangle className="w-6 h-6" />,
      title: "Issue Reporting",
      description: "Quickly report and categorize project issues with detailed descriptions and supporting documents."
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Team Assignment",
      description: "Assign issues to specific team members and track responsibility across your organization."
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Progress Tracking",
      description: "Monitor issue status from Open to Resolved with detailed progress updates and timelines."
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Document Management",
      description: "Attach supporting documents, images, and evidence files to provide complete context."
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Analytics Dashboard",
      description: "Get insights into issue trends, resolution times, and team performance metrics."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Reliable",
      description: "Built with enterprise-grade security and reliable cloud infrastructure."
    }
  ];

  const steps = [
    {
      number: "01",
      title: "Sign Up & Setup",
      description: "Create your account, verify your email, and set up your profile with your role and team information.",
      icon: <Users className="w-8 h-8" />
    },
    {
      number: "02", 
      title: "Report Issues",
      description: "Use our intuitive form to report issues with categories, impact levels, and supporting documentation.",
      icon: <AlertTriangle className="w-8 h-8" />
    },
    {
      number: "03",
      title: "Track Progress",
      description: "Monitor issue resolution with real-time updates, comments, and status changes from your team.",
      icon: <TrendingUp className="w-8 h-8" />
    },
    {
      number: "04",
      title: "Resolve & Document",
      description: "Mark issues as resolved with evidence documentation and maintain a complete audit trail.",
      icon: <CheckCircle className="w-8 h-8" />
    }
  ];

  const categories = [
    "Material Procurement Delay",
    "Material Quality Test Delay", 
    "Client Change Order",
    "Site Execution Delay",
    "Payment-Related Hold-up",
    "Others"
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center mb-8">
              <div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mr-4">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
                Project Issue Tracker
              </h1>
            </div>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Streamline your project management with our comprehensive issue tracking system. 
              Report, assign, track, and resolve project issues efficiently.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={onGetStarted}
                className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-2"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <div className="text-sm text-gray-500">
                No credit card required • Setup in 2 minutes
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Manage Project Issues
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools your team needs to identify, 
              track, and resolve project issues efficiently.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get started with our simple 4-step process to transform your project issue management.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="relative mb-8">
                  <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                    {step.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold text-sm">{step.number}</span>
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Issue Categories Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Issue Categories
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our system supports various project issue types with specific resolution requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category, index) => (
              <div key={index} className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-100">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                  <h3 className="text-lg font-semibold text-gray-900">{category}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="py-20 bg-gradient-to-br from-blue-600 to-indigo-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Why Choose Our Issue Tracker?
            </h2>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Join thousands of teams who have improved their project efficiency with our platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">50% Faster</h3>
              <p className="text-blue-100">Issue resolution time compared to traditional methods</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">95% Accuracy</h3>
              <p className="text-blue-100">In issue tracking and status reporting</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">100% Team</h3>
              <p className="text-blue-100">Visibility and collaboration across all stakeholders</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Ready to Transform Your Project Management?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Start tracking and resolving project issues more efficiently today. 
            No setup fees, no long-term contracts.
          </p>
          
          <div className="bg-gray-50 rounded-xl p-8 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-gray-700">Free to start</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-gray-700">2-minute setup</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span className="text-gray-700">24/7 support</span>
              </div>
            </div>
          </div>

          <button
            onClick={onGetStarted}
            className="bg-blue-600 text-white px-12 py-4 rounded-lg text-xl font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-3 mx-auto"
          >
            <span>Start Your Free Account</span>
            <ArrowRight className="w-6 h-6" />
          </button>
          
          <p className="text-sm text-gray-500 mt-4">
            Join your team in 2 minutes • No credit card required
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center space-x-4 mb-8">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold">Project Issue Tracker</span>
          </div>
          
          <div className="text-center text-gray-400">
            <p className="mb-4">
              Streamline your project management with comprehensive issue tracking and resolution.
            </p>
            <p>&copy; 2024 Project Issue Tracker. Built for efficient project management.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
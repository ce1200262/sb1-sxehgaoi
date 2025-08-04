import React, { useState } from 'react';
import { Plus, X, Upload, Calendar, User, AlertTriangle } from 'lucide-react';
import { Issue, ISSUE_CATEGORIES, ASSIGNEE_OPTIONS } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { storageService } from '../lib/storage';

interface IssueFormProps {
  onSubmit: (issue: Omit<Issue, 'id' | 'dateRaised' | 'progressUpdates'>) => void;
  onCancel: () => void;
  editingIssue?: Issue;
}

export const IssueForm: React.FC<IssueFormProps> = ({ onSubmit, onCancel, editingIssue }) => {
  const { profile } = useAuth();
  
  const [formData, setFormData] = useState({
    category: editingIssue?.category || ISSUE_CATEGORIES[0],
    description: editingIssue?.description || '',
    raisedBy: editingIssue?.raisedBy || profile?.full_name || '',
    impact: editingIssue?.impact || 'Moderate' as const,
    assignedTo: editingIssue?.assignedTo || ASSIGNEE_OPTIONS[0],
    targetResolutionDate: editingIssue?.targetResolutionDate ? 
      new Date(editingIssue.targetResolutionDate).toISOString().split('T')[0] : '',
    assigneeRemarks: editingIssue?.assigneeRemarks || '',
    supportingDocuments: [] as string[]
  });

  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ file: File; name: string; url: string }>>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Use the URLs from uploaded files, fallback to form data
    const documentUrls = uploadedFiles.length > 0 
      ? uploadedFiles.map(f => f.url).filter(Boolean)
      : formData.supportingDocuments.filter(Boolean);
    
    onSubmit({
      ...formData,
      status: 'Open',
      progressUpdates: [],
      supportingDocuments: documentUrls.length > 0 ? documentUrls : []
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFileSelection(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFileSelection(files);
  };

  const handleFileSelection = async (files: File[]) => {
    if (files.length === 0) return;
    
    setUploading(true);
    
    try {
      const newUploadedFiles: Array<{ file: File; name: string; url: string }> = [];
      
      for (const file of files) {
        const validation = storageService.validateFile(file);
        if (!validation.valid) {
          alert(`${file.name}: ${validation.error}`);
          continue;
        }
        
        try {
          // Generate unique file path
          const tempId = `temp_${Date.now()}`;
          const filePath = storageService.generateFilePath(tempId, file.name);
          
          // Upload file to Supabase Storage
          const storagePath = await storageService.uploadFile(file, filePath);
          
          // Get public URL
          const publicUrl = await storageService.getFileUrl(storagePath);
          
          newUploadedFiles.push({ 
            file, 
            name: file.name, 
            url: publicUrl 
          });
        } catch (uploadError) {
          console.error(`Failed to upload ${file.name}:`, uploadError);
          alert(`Failed to upload ${file.name}. Please try again.`);
        }
      }
      
      // Add successfully uploaded files to the list
      setUploadedFiles(prev => [...prev, ...newUploadedFiles]);
      
      // Add URLs to form data
      const fileUrls = newUploadedFiles.map(f => f.url);
      setFormData(prev => ({
        ...prev,
        supportingDocuments: [...prev.supportingDocuments.filter(Boolean), ...fileUrls]
      }));
      
    } catch (error) {
      console.error('Error handling files:', error);
      alert('Error processing files. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeDocument = (index: number) => {
    setFormData(prev => ({
      ...prev,
      supportingDocuments: prev.supportingDocuments.filter((_, i) => i !== index)
    }));
    
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Initialize form data for editing
  React.useEffect(() => {
    if (editingIssue?.supportingDocuments) {
      setFormData(prev => ({
        ...prev,
        supportingDocuments: editingIssue.supportingDocuments || []
      }));
    }
  }, [editingIssue]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {editingIssue ? 'Edit Issue' : 'Raise New Issue'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Category *
              </label>
              <select
                value={formData.category.name}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  category: ISSUE_CATEGORIES.find(cat => cat.name === e.target.value)!
                }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                {ISSUE_CATEGORIES.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-500 mt-1">
                Examples: {formData.category.examples.join(', ')}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Impact on Work *
              </label>
              <select
                value={formData.impact}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  impact: e.target.value as 'Critical' | 'Moderate' | 'Minor'
                }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="Critical">Critical</option>
                <option value="Moderate">Moderate</option>
                <option value="Minor">Minor</option>
              </select>
              <div className="flex items-center mt-1">
                <AlertTriangle className={`w-4 h-4 mr-1 ${
                  formData.impact === 'Critical' ? 'text-red-500' :
                  formData.impact === 'Moderate' ? 'text-yellow-500' : 'text-green-500'
                }`} />
                <p className="text-sm text-gray-500">
                  {formData.impact === 'Critical' ? 'Blocks work progress' :
                   formData.impact === 'Moderate' ? 'Slows down progress' : 'Minor inconvenience'}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Issue Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Provide a detailed description of the issue..."
              required
            />
          </div>

          {/* Raised By and Assignment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Raised By *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={formData.raisedBy}
                  readOnly={!editingIssue} // Only allow editing when editing an existing issue
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your name"
                  required
                />
              </div>
              {!editingIssue && (
                <p className="text-xs text-gray-500 mt-1">
                  This field is automatically filled with your name
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assign To *
              </label>
              <select
                value={formData.assignedTo}
                onChange={(e) => setFormData(prev => ({ ...prev, assignedTo: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                {ASSIGNEE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Target Resolution Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Resolution Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={formData.targetResolutionDate}
                onChange={(e) => setFormData(prev => ({ ...prev, targetResolutionDate: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </div>

          {/* Assignee Remarks */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assignee Remarks (Optional)
            </label>
            <textarea
              value={formData.assigneeRemarks}
              onChange={(e) => setFormData(prev => ({ ...prev, assigneeRemarks: e.target.value }))}
              rows={3}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="How do you plan to address this issue?"
            />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supporting Documents (Optional)
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-6 transition-colors ${
                dragActive ? 'border-blue-500 bg-blue-50' : 
                uploading ? 'border-yellow-500 bg-yellow-50' : 'border-gray-300'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="text-center">
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
                    <p className="text-sm text-yellow-600 mb-2">Uploading files...</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-sm text-gray-600 mb-2">
                      Drag and drop files here, or{' '}
                      <label className="text-blue-600 hover:text-blue-800 cursor-pointer">
                        browse
                        <input
                          type="file"
                          multiple
                          accept="image/*,.pdf,.doc,.docx,.txt"
                          onChange={handleFileInput}
                          className="hidden"
                          disabled={uploading}
                        />
                      </label>
                    </p>
                    <p className="text-xs text-gray-500">
                      Images, PDFs, Documents (Max 10MB each)
                    </p>
                  </>
                )}
              </div>
            </div>

            {formData.supportingDocuments.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-medium text-gray-700">Uploaded Files:</p>
                {formData.supportingDocuments.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 border p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      {doc.startsWith('http') ? (
                        <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                      ) : (
                        <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
                      )}
                      <span className="text-sm text-gray-700 font-medium">
                        {uploadedFiles.find(f => f.url === doc)?.name || doc.split('/').pop() || `Document ${index + 1}`}
                      </span>
                      {doc.startsWith('http') && (
                        <span className="text-xs text-green-600">✓ Uploaded</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDocument(index)}
                      className="text-red-500 hover:text-red-700 p-1"
                      disabled={uploading}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>{editingIssue ? 'Update Issue' : 'Raise Issue'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
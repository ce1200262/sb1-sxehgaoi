import React, { useState, useEffect } from 'react';
import { Eye, Download, FileText, Image, X } from 'lucide-react';
import { storageService } from '../lib/storage';
import { supabase } from '../lib/supabase';

interface DocumentViewerProps {
  documents: string[];
  issueId: string;
  title: string;
}

interface DocumentInfo {
  name: string;
  url: string;
  type: 'image' | 'pdf' | 'other';
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ documents, issueId, title }) => {
  const [documentInfos, setDocumentInfos] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        // Fetch document details from database
        const { data: dbDocuments, error } = await supabase
          .from('bolt_supporting_documents')
          .select('file_name, file_url')
          .eq('issue_id', issueId);

        if (error) {
          console.error('Error fetching documents:', error);
        }

        const infos = documents.map((doc) => {
          // Find matching document in database
          const dbDoc = dbDocuments?.find(d => d.file_name === doc || d.file_url === doc);
          const type = storageService.getFileType(doc);
          
          return {
            name: dbDoc?.file_name || doc,
            url: dbDoc?.file_url || doc,
            type
          };
        });
        
        setDocumentInfos(infos);
      } catch (error) {
        console.error('Error loading documents:', error);
      } finally {
        setLoading(false);
      }
    };

    if (documents.length > 0) {
      loadDocuments();
    } else {
      setLoading(false);
    }
  }, [documents, issueId]);

  const handleImageClick = (url: string) => {
    setSelectedImage(url);
  };

  const handleDownload = (doc: DocumentInfo) => {
    if (doc.url && doc.url.startsWith('http')) {
      // Create a temporary link to download the file
      const link = document.createElement('a');
      link.href = doc.url;
      link.download = doc.name;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      console.log('Download not available for:', doc.name);
      alert('Download not available for this file');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/4 mb-3"></div>
        <div className="space-y-2">
          <div className="h-12 bg-gray-200 rounded"></div>
          <div className="h-12 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (documentInfos.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
      <div className="space-y-2">
        {documentInfos.map((doc, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
            <div className="flex items-center space-x-3">
              {doc.type === 'image' ? (
                <Image className="w-5 h-5 text-blue-600" />
              ) : doc.type === 'pdf' ? (
                <FileText className="w-5 h-5 text-red-600" />
              ) : (
                <FileText className="w-5 h-5 text-gray-600" />
              )}
              <div>
                <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                <p className="text-xs text-gray-500 capitalize">{doc.type} file</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {doc.type === 'image' && (
                <button
                  onClick={() => handleImageClick(doc.url)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="View image"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              {doc.type === 'pdf' && (
                <button
                  onClick={() => {
                    if (doc.url && doc.url.startsWith('http')) {
                      window.open(doc.url, '_blank');
                    } else {
                      alert('Preview not available for this file');
                    }
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Open PDF"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => handleDownload(doc)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
            >
              <X className="w-8 h-8" />
            </button>
            <img
              src={selectedImage}
              alt="Document preview"
              className="max-w-full max-h-full object-contain rounded-lg"
              onError={() => {
                console.error('Failed to load image:', selectedImage);
                setSelectedImage(null);
                alert('Failed to load image preview');
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
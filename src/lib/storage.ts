import { supabase } from './supabase';

export class StorageService {
  private bucketName = 'issue-documents';

  async uploadFile(file: File, path: string): Promise<string> {
    try {
      // Check if bucket exists, if not create it
      const { data: buckets } = await supabase.storage.listBuckets();
      const bucketExists = buckets?.some(bucket => bucket.name === this.bucketName);
      
      if (!bucketExists) {
        console.warn(`Bucket ${this.bucketName} does not exist. File upload may fail.`);
      }

      const { data, error } = await supabase.storage
        .from(this.bucketName)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true // Allow overwriting files
        });

      if (error) {
        console.error('Upload error:', error);
        throw new Error(`Upload failed: ${error.message}`);
      }
      
      return data.path;
    } catch (error) {
      console.error('Storage upload failed:', error);
      throw error instanceof Error ? error : new Error('Failed to upload file');
    }
  }

  async getFileUrl(path: string): Promise<string> {
    try {
      const { data } = supabase.storage
        .from(this.bucketName)
        .getPublicUrl(path);
      
      if (!data.publicUrl) {
        throw new Error('Failed to generate public URL');
      }
      
      return data.publicUrl;
    } catch (error) {
      console.error('Failed to get file URL:', error);
      throw new Error('Failed to get file URL');
    }
  }

  async deleteFile(path: string): Promise<void> {
    try {
      const { error } = await supabase.storage
        .from(this.bucketName)
        .remove([path]);

      if (error) {
        console.error('Delete error:', error);
        throw error;
      }
    } catch (error) {
      console.error('Storage delete failed:', error);
      throw new Error('Failed to delete file');
    }
  }

  async listFiles(folder?: string): Promise<any[]> {
    try {
      const { data, error } = await supabase.storage
        .from(this.bucketName)
        .list(folder);

      if (error) {
        console.error('List files error:', error);
        throw error;
      }
      
      return data || [];
    } catch (error) {
      console.error('Failed to list files:', error);
      return [];
    }
  }

  getFileType(fileName: string): 'image' | 'pdf' | 'other' {
    const extension = fileName.toLowerCase().split('.').pop();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension || '')) {
      return 'image';
    } else if (extension === 'pdf') {
      return 'pdf';
    }
    
    return 'other';
  }

  generateFilePath(issueId: string, fileName: string): string {
    const timestamp = Date.now();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    return `issues/${issueId}/${timestamp}_${sanitizedFileName}`;
  }

  // Helper method to validate file size and type
  validateFile(file: File): { valid: boolean; error?: string } {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];

    if (file.size > maxSize) {
      return { valid: false, error: 'File size must be less than 10MB' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'File type not supported. Please upload images, PDFs, or documents.' };
    }

    return { valid: true };
  }

  // Helper to check if storage is available
  async checkStorageAvailability(): Promise<boolean> {
    try {
      const { data: buckets } = await supabase.storage.listBuckets();
      return buckets?.some(bucket => bucket.name === this.bucketName) || false;
    } catch (error) {
      console.error('Storage check failed:', error);
      return false;
    }
  }
}

export const storageService = new StorageService();
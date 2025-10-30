export type UploadStatus = 'upload' | 'verified' | 'rejected';

export interface UploadRecord {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number | null;
  contentType: string | null;
  uploadUrl?: string | null;
  status: UploadStatus;
  createdAt: number;
  updatedAt: number;
}

export interface UploadsResponse {
  uploads: UploadRecord[];
  currentPage: number;
  totalPages: number;
  totalUploads: number;
}

export interface CreateUploadUrlRequest {
  filename: string;
}

export interface CreateUploadUrlResponse {
  uploadUrl: string;
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number | null;
  contentType: string | null;
  status: UploadStatus;
  createdAt: number;
  updatedAt: number;
}

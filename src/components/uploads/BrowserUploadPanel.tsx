import React, { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import Button from '../common/Button';

const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024 * 1024;

type UploadState = 'idle' | 'uploading' | 'success' | 'error';

interface BrowserUploadPanelProps {
  uploadUrl: string | null | undefined;
  uploadId?: string;
  disabled?: boolean;
  onUploadStart?: (file: File) => void;
  onUploadProgress?: (percentage: number) => void;
  onUploadSuccess?: (file: File) => void;
  onUploadError?: (message: string) => void;
}

const formatSizeLimit = (bytes: number) => {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes < 1024) {
    return `${megabytes.toFixed(0)}MB`;
  }

  const gigabytes = bytes / (1024 * 1024 * 1024);
  return `${gigabytes.toFixed(0)}GB`;
};

const BrowserUploadPanel: React.FC<BrowserUploadPanelProps> = ({
  uploadUrl,
  uploadId,
  disabled = false,
  onUploadStart,
  onUploadProgress,
  onUploadSuccess,
  onUploadError
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);

  useEffect(() => {
    return () => {
      if (xhrRef.current) {
        xhrRef.current.abort();
        xhrRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    setSelectedFile(null);
    setUploadState('idle');
    setUploadProgress(0);
    setUploadError(null);
    setIsDragActive(false);
    if (xhrRef.current) {
      xhrRef.current.abort();
      xhrRef.current = null;
    }
  }, [uploadUrl, uploadId]);

  const hasUploadUrl = Boolean(uploadUrl);
  const isInteractionDisabled = disabled || !hasUploadUrl || uploadState === 'uploading';

  const sizeLimitLabel = useMemo(() => formatSizeLimit(MAX_UPLOAD_SIZE_BYTES), []);

  const uploadFileWithProgress = (url: string, file: File) => {
    return new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;
      xhr.open('PUT', url);
      if (file.type) {
        xhr.setRequestHeader('Content-Type', file.type);
      }
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentage = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(percentage);
          onUploadProgress?.(percentage);
        }
      };
      xhr.onload = () => {
        xhrRef.current = null;
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}.`));
        }
      };
      xhr.onerror = () => {
        xhrRef.current = null;
        reject(new Error('Network error while uploading the file.'));
      };
      xhr.onabort = () => {
        xhrRef.current = null;
        reject(new Error('Upload was canceled.'));
      };
      xhr.send(file);
    });
  };

  const validateFile = (file: File | undefined | null) => {
    if (!file) {
      return 'No file selected.';
    }
    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      return `File exceeds the ${sizeLimitLabel} limit.`;
    }
    const hasValidMime = file.type.startsWith('video/');
    const hasValidExtension = /\.(mp4|mov)$/i.test(file.name);
    if (!hasValidMime && !hasValidExtension) {
      return 'Only MP4 or MOV videos are supported.';
    }
    return null;
  };

  const startUpload = async (file: File) => {
    if (!uploadUrl) {
      setUploadError('Upload URL not available. Request a new upload URL and try again.');
      setUploadState('error');
      onUploadError?.('Upload URL not available. Request a new upload URL and try again.');
      return;
    }

    setUploadState('uploading');
    setUploadProgress(0);
    setUploadError(null);
    onUploadStart?.(file);

    try {
      await uploadFileWithProgress(uploadUrl, file);
      setUploadState('success');
      setUploadProgress(100);
      onUploadSuccess?.(file);
    } catch (uploadException) {
      const message =
        uploadException instanceof Error ? uploadException.message : 'Upload failed. Try again.';
      setUploadState('error');
      setUploadError(message);
      onUploadError?.(message);
    }
  };

  const handleFileSelection = (file: File | null | undefined) => {
    if (!file) {
      return;
    }

    const validationError = validateFile(file);
    if (validationError) {
      setUploadState('error');
      setUploadError(validationError);
      setSelectedFile(file);
      onUploadError?.(validationError);
      return;
    }

    setSelectedFile(file);
    void startUpload(file);
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelection(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isInteractionDisabled) {
      return;
    }
    setIsDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragActive(false);
    if (isInteractionDisabled) {
      return;
    }
    const file = event.dataTransfer.files?.[0];
    handleFileSelection(file);
  };

  const handleBrowseClick = () => {
    if (isInteractionDisabled) {
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <div>
      <div
        className={clsx(
          'flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-sm transition',
          isDragActive
            ? 'border-brand-500 bg-brand-500/10 text-brand-100'
            : 'border-slate-700 bg-slate-950/60 text-slate-300',
          isInteractionDisabled && 'opacity-60'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <svg
          className="h-10 w-10 text-slate-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 15.75 3 19.5A2.25 2.25 0 0 0 5.25 21.75H18.75A2.25 2.25 0 0 0 21 19.5V15.75M7.5 11.25 12 6.75 16.5 11.25M12 6.75V18"
          />
        </svg>
        <p className="mt-3 text-center text-sm text-slate-300">
          Drag and drop an MP4 or MOV video here, or
        </p>
        <Button
          type="button"
          variant="secondary"
          className="mt-3"
          onClick={handleBrowseClick}
          disabled={isInteractionDisabled}
        >
          Browse files
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".mp4,.mov,video/mp4,video/quicktime"
          className="hidden"
          onChange={handleFileInputChange}
        />
        <p className="mt-4 text-xs text-slate-500">
          Max size {sizeLimitLabel}. Upload immediately after generating the URL.
        </p>
        {!hasUploadUrl && (
          <p className="mt-3 text-xs font-medium text-amber-400">
            Upload URL not available. Generate a fresh upload link and try again.
          </p>
        )}
        {selectedFile && (
          <p className="mt-4 text-xs text-slate-400">
            {selectedFile.name}{' '}
            {uploadState === 'uploading' && uploadProgress
              ? `• Uploading ${uploadProgress}%`
              : null}
            {uploadState === 'uploading' && !uploadProgress ? '• Uploading…' : null}
            {uploadState === 'success' ? '• Upload complete' : null}
          </p>
        )}
        {uploadState === 'error' && uploadError && (
          <p className="mt-3 text-xs font-medium text-rose-400">{uploadError}</p>
        )}
        {uploadState === 'success' && (
          <Button type="button" variant="ghost" className="mt-3" onClick={handleBrowseClick}>
            Upload another file
          </Button>
        )}
      </div>
      {uploadId && (
        <p className="mt-3 text-xs text-slate-500">
          Upload ID <code className="rounded bg-slate-900/70 px-2 py-0.5">{uploadId}</code>. Use this
          ID when creating new projects.
        </p>
      )}
    </div>
  );
};

export default BrowserUploadPanel;

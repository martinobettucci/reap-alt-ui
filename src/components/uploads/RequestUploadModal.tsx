import React, { useEffect, useMemo, useState } from 'react';
import { useCreateUploadUrlMutation, useNotify } from '../../hooks';
import Button from '../common/Button';
import { CreateUploadUrlResponse } from '../../types';
import BrowserUploadPanel from './BrowserUploadPanel';
import { upsertUserUpload } from '../../storage/uploadsStore';

interface RequestUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const copyToClipboard = async (value: string) => {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard', error);
    return false;
  }
};

const RequestUploadModal: React.FC<RequestUploadModalProps> = ({ isOpen, onClose }) => {
  const [filename, setFilename] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const {
    data: mutationData,
    error,
    isError,
    isPending,
    mutateAsync,
    reset
  } = useCreateUploadUrlMutation();
  const { success, error: notifyError } = useNotify();

  useEffect(() => {
    if (!isOpen) {
      setFilename('');
      setCopyState('idle');
      reset();
    }
  }, [isOpen, reset]);

  const result = useMemo<CreateUploadUrlResponse | null>(() => {
    return mutationData?.data ?? null;
  }, [mutationData]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!filename.trim()) {
      return;
    }

    setCopyState('idle');
    try {
      const response = await mutateAsync({ filename: filename.trim() });
      const createdUpload = response?.data;
      if (createdUpload) {
        void upsertUserUpload({
          id: createdUpload.id,
          uploadUrl: createdUpload.uploadUrl ?? null,
          fileName: createdUpload.fileName ?? createdUpload.id,
          fileType: createdUpload.fileType ?? null,
          fileSize: createdUpload.fileSize ?? null,
          contentType: createdUpload.contentType ?? null,
          status: createdUpload.status ?? null,
          createdAt: createdUpload.createdAt ?? null,
          updatedAt: createdUpload.updatedAt ?? null,
          savedAt: Date.now()
        }).catch((storeError) => {
          console.warn('Failed to persist upload metadata locally.', storeError);
        });
      }
      success('Upload URL generated', 'Copy the ID to create clipping, reframe, or dubbing jobs.');
    } catch (mutationError) {
      const message =
        mutationError instanceof Error ? mutationError.message : 'Failed to generate upload URL.';
      notifyError('Upload URL request failed', message);
    }
  };

  const handleCopy = async (value: string) => {
    const success = await copyToClipboard(value);
    setCopyState(success ? 'copied' : 'error');
    setTimeout(() => setCopyState('idle'), 2000);
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Request upload URL</h2>
            <p className="mt-1 text-sm text-slate-400">
              Generate a presigned upload URL for your source video. Use this immediately to PUT the file
              to Reap storage.
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-300">
            Filename
            <input
              type="text"
              value={filename}
              onChange={(event) => setFilename(event.target.value)}
              placeholder="my-video.mp4"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/60"
              disabled={isPending}
              required
            />
          </label>
          <p className="text-xs text-slate-500">
            Supported formats: MP4, MOV. Maximum size 5GB. Upload using an HTTP PUT to the generated URL
            right after requesting it.
          </p>

          {isError && (
            <p className="text-sm text-rose-400">
              {error instanceof Error ? error.message : 'Something went wrong.'}
            </p>
          )}

          <div className="flex items-center justify-between">
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Generating…' : 'Generate URL'}
            </Button>
            <Button type="button" variant="ghost" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
          </div>
        </form>

        {result && (
          <div className="mt-6 space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Upload ID</p>
              <div className="mt-1 flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-slate-950 px-3 py-2 text-sm text-slate-200">
                  {result.id}
                </code>
                <Button variant="ghost" className="px-3" onClick={() => handleCopy(result.id)}>
                  Copy
                </Button>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Upload URL</p>
              <div className="mt-1 flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-slate-950 px-3 py-2 text-sm text-slate-200">
                  {result.uploadUrl}
                </code>
                <Button variant="ghost" className="px-3" onClick={() => handleCopy(result.uploadUrl)}>
                  Copy
                </Button>
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
              Use <code>curl -X PUT "{result.uploadUrl}" --data-binary @/path/to/file.mp4</code> or any HTTP client to
              upload. Store the upload ID for project creation.
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Upload from the browser</p>
              <div className="mt-2">
                <BrowserUploadPanel
                  uploadUrl={result.uploadUrl}
                  uploadId={result.id}
                  onUploadSuccess={(file) => {
                    success('Upload completed', `${file.name} uploaded to Reap.`);
                  }}
                  onUploadError={(message) => {
                    notifyError('Upload failed', message);
                  }}
                />
              </div>
            </div>
            {copyState === 'copied' && (
              <p className="text-xs font-medium text-emerald-400">Copied to clipboard</p>
            )}
            {copyState === 'error' && (
              <p className="text-xs font-medium text-rose-400">Unable to copy. Copy manually.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestUploadModal;

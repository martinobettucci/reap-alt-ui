import React, { useMemo, useState } from 'react';
import Button from '../common/Button';
import BrowserUploadPanel from './BrowserUploadPanel';
import { UploadRecord } from '../../types';
import { useNotify } from '../../hooks';
import { upsertUserUpload } from '../../storage/uploadsStore';

interface FulfillUploadModalProps {
  upload: UploadRecord | null;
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

const FulfillUploadModal: React.FC<FulfillUploadModalProps> = ({ upload, onClose }) => {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const { success, error: notifyError } = useNotify();

  const uploadUrl = useMemo(() => upload?.uploadUrl ?? null, [upload]);

  if (!upload) {
    return null;
  }

  const handleCopy = async (value: string) => {
    const successCopy = await copyToClipboard(value);
    setCopyState(successCopy ? 'copied' : 'error');
    setTimeout(() => setCopyState('idle'), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Upload pending file</h2>
            <p className="mt-1 text-sm text-slate-400">
              Upload the media for this pending upload record. Once complete, the upload will be verified
              automatically when first used in a project.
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

        <div className="mt-6 space-y-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Upload ID</p>
            <div className="mt-1 flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg bg-slate-950 px-3 py-2 text-sm text-slate-200">
                {upload.id}
              </code>
              <Button variant="ghost" className="px-3" onClick={() => handleCopy(upload.id)}>
                Copy
              </Button>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Filename</p>
            <div className="mt-1 rounded-lg bg-slate-950 px-3 py-2 text-sm text-slate-200">
              {upload.fileName}
            </div>
          </div>
          {uploadUrl ? (
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Upload URL</p>
              <div className="mt-1 flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg bg-slate-950 px-3 py-2 text-sm text-slate-200">
                  {uploadUrl}
                </code>
                <Button variant="ghost" className="px-3" onClick={() => handleCopy(uploadUrl)}>
                  Copy
                </Button>
              </div>
              <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
                Use <code>curl -X PUT "{uploadUrl}" --data-binary @/path/to/file.mp4</code> or any HTTP client to
                upload. Upload URLs expire—if this one fails, request a new upload URL.
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              This upload does not currently expose a presigned URL. Request a new upload URL to continue.
            </div>
          )}
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Upload from the browser</p>
            <div className="mt-2">
              <BrowserUploadPanel
                uploadId={upload.id}
                uploadUrl={uploadUrl}
                disabled={upload.status !== 'upload'}
                onUploadStart={(_file) => {
                  void upsertUserUpload({
                    id: upload.id,
                    uploadUrl: uploadUrl ?? null,
                    fileName: upload.fileName ?? upload.id,
                    fileType: upload.fileType ?? null,
                    fileSize: upload.fileSize ?? null,
                    contentType: upload.contentType ?? null,
                    status: upload.status ?? null,
                    createdAt: upload.createdAt ?? null,
                    updatedAt: upload.updatedAt ?? null,
                    savedAt: Date.now()
                  }).catch((storeError) => {
                    console.warn('Failed to persist upload metadata locally.', storeError);
                  });
                }}
                onUploadSuccess={(file) => {
                  success('Upload completed', `${file.name} uploaded to Reap.`);
                  onClose();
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
      </div>
    </div>
  );
};

export default FulfillUploadModal;

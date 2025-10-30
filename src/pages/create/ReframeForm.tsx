import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import { useCreateReframeMutation, useNotify, useUploadsQuery } from '../../hooks';

interface ReframeFormState {
  uploadId: string;
  genre: string;
  orientation: 'portrait' | 'square';
  disableAutoSplit: boolean;
}

const defaultState: ReframeFormState = {
  uploadId: '',
  genre: 'talking',
  orientation: 'portrait',
  disableAutoSplit: false
};

const ReframeForm: React.FC = () => {
  const [state, setState] = useState(defaultState);
  const [errorText, setErrorText] = useState<string | null>(null);
  const { mutateAsync, isPending } = useCreateReframeMutation();
  const navigate = useNavigate();
  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 50, statusFilter: 'all' });
  const { success, error } = useNotify();

  const verifiedUploads = (uploadsQuery.uploads ?? []).filter((upload) => upload.status === 'verified');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!state.uploadId) {
      setErrorText('Select a verified upload to continue.');
      return;
    }
    setErrorText(null);

    try {
      const response = await mutateAsync({
        uploadId: state.uploadId,
        genre: state.genre,
        orientation: state.orientation,
        disableAutoSplit: state.disableAutoSplit
      });
      success('Reframe project submitted', 'View progress under Projects.');
      const projectId = response.data?.id;
      if (projectId) {
        navigate(`/projects/${projectId}`);
      }
    } catch (mutationError) {
      const message = mutationError instanceof Error ? mutationError.message : 'Unable to create reframe project.';
      error('Reframe creation failed', message);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-4 border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-2">
        <label className="text-sm text-slate-200">
          Upload
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
            value={state.uploadId}
            onChange={(event) => setState((prev) => ({ ...prev, uploadId: event.target.value }))}
          >
            <option value="">Select a verified upload</option>
            {verifiedUploads.map((upload) => (
              <option key={upload.id} value={upload.id}>
                {upload.fileName}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-200">
          Genre
          <input
            type="text"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.genre}
            onChange={(event) => setState((prev) => ({ ...prev, genre: event.target.value }))}
            placeholder="talking"
          />
        </label>
        <label className="text-sm text-slate-200">
          Orientation
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.orientation}
            onChange={(event) =>
              setState((prev) => ({ ...prev, orientation: event.target.value as ReframeFormState['orientation'] }))
            }
          >
            <option value="portrait">Portrait</option>
            <option value="square">Square</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={state.disableAutoSplit}
            onChange={(event) => setState((prev) => ({ ...prev, disableAutoSplit: event.target.checked }))}
          />
          Disable auto split
        </label>
      </div>

      {errorText && <p className="text-sm text-rose-400">{errorText}</p>}

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Submitting…' : 'Create reframe project'}
      </Button>
    </form>
  );
};

export default ReframeForm;

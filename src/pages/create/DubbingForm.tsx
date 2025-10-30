import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import { useCreateDubbingMutation, useNotify, useUploadsQuery } from '../../hooks';
import { UploadRecord } from '../../types';

interface DubbingFormState {
  uploadId: string;
  sourceLanguage: string;
  targetLanguage: string;
}

const defaultState: DubbingFormState = {
  uploadId: '',
  sourceLanguage: 'en-US',
  targetLanguage: 'es-ES'
};

const DubbingForm: React.FC = () => {
  const [state, setState] = useState(defaultState);
  const [errorText, setErrorText] = useState<string | null>(null);

  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 50, statusFilter: 'all' });
  const verifiedUploads = useMemo(
    () => (uploadsQuery.uploads ?? []).filter((upload) => upload.status === 'verified'),
    [uploadsQuery.uploads]
  );

  const { mutateAsync, isPending } = useCreateDubbingMutation();
  const navigate = useNavigate();
  const { success, error } = useNotify();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!state.uploadId) {
      setErrorText('Select a verified upload to continue.');
      return;
    }
    if (!state.sourceLanguage || !state.targetLanguage) {
      setErrorText('Specify both source and target languages.');
      return;
    }
    setErrorText(null);

    try {
      const response = await mutateAsync({
        uploadId: state.uploadId,
        sourceLanguage: state.sourceLanguage,
        targetLanguage: state.targetLanguage
      });
      success('Dubbing project submitted', 'View progress under Projects.');
      const projectId = response.data?.id;
      if (projectId) {
        navigate(`/projects/${projectId}`);
      }
    } catch (mutationError) {
      const message = mutationError instanceof Error ? mutationError.message : 'Unable to create dubbing project.';
      error('Dubbing creation failed', message);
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
            {verifiedUploads.map((upload: UploadRecord) => (
              <option key={upload.id} value={upload.id}>
                {upload.fileName}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-200">
          Source language
          <input
            type="text"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.sourceLanguage}
            onChange={(event) => setState((prev) => ({ ...prev, sourceLanguage: event.target.value }))}
            placeholder="en-US"
          />
        </label>
        <label className="text-sm text-slate-200">
          Target language
          <input
            type="text"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.targetLanguage}
            onChange={(event) => setState((prev) => ({ ...prev, targetLanguage: event.target.value }))}
            placeholder="es-ES"
          />
        </label>
        <p className="text-xs text-slate-500">
          Hint: Use language codes from the Dubbing Languages endpoint (e.g., en-US, es-MX, fr-FR).
        </p>
      </div>

      {errorText && <p className="text-sm text-rose-400">{errorText}</p>}

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Submitting…' : 'Create dubbing project'}
      </Button>
    </form>
  );
};

export default DubbingForm;

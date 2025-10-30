import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import {
  useCreateDubbingMutation,
  useNotify,
  useUploadsQuery,
  useVerifiedUploadsOptions,
  useDubbingLanguagesQuery
} from '../../hooks';
import { UploadRecord } from '../../types';
import { upsertUserProject } from '../../storage/sessionProjectsStore';
import { UserPreferences, getDefaultUserPreferences } from '../../storage/preferencesStore';

interface DubbingFormState {
  uploadId: string;
  sourceLanguage: string;
  targetLanguage: string;
}

const defaultState: DubbingFormState = {
  uploadId: '',
  sourceLanguage: '',
  targetLanguage: ''
};

const DEFAULT_FALLBACK_SOURCE_LANGUAGE = 'en-US';
const DEFAULT_TARGET_LANGUAGE = 'es-ES';

interface DubbingFormProps {
  preferences?: UserPreferences;
}

const DubbingForm: React.FC<DubbingFormProps> = ({ preferences }) => {
  const resolvedPreferences = preferences ?? getDefaultUserPreferences();
  const preferredSourceLanguage =
    resolvedPreferences.preferredLanguage || DEFAULT_FALLBACK_SOURCE_LANGUAGE;
  const [state, setState] = useState<DubbingFormState>(() => ({
    ...defaultState,
    sourceLanguage: preferredSourceLanguage
  }));
  const [errorText, setErrorText] = useState<string | null>(null);

  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 50, statusFilter: 'all' });
  const { uploads: uploadOptions } = useVerifiedUploadsOptions(uploadsQuery.uploads);
  const { mutateAsync, isPending } = useCreateDubbingMutation();
  const navigate = useNavigate();
  const { success, error } = useNotify();
  const dubbingLanguagesQuery = useDubbingLanguagesQuery();

  const sourceLanguageOptions = dubbingLanguagesQuery.sourceLanguages;
  const targetLanguageOptions = dubbingLanguagesQuery.targetLanguages;
  const usingSourceDropdown = !dubbingLanguagesQuery.isError;
  const usingTargetDropdown = !dubbingLanguagesQuery.isError;

  useEffect(() => {
    if (!usingSourceDropdown || sourceLanguageOptions.length === 0) {
      return;
    }

    setState((prev) => {
      if (prev.sourceLanguage) {
        return prev;
      }
      const defaultOption =
        sourceLanguageOptions.find((language) => language.code === preferredSourceLanguage) ??
        sourceLanguageOptions.find((language) => language.code === DEFAULT_FALLBACK_SOURCE_LANGUAGE) ??
        sourceLanguageOptions[0];

      if (!defaultOption || prev.sourceLanguage === defaultOption.code) {
        return prev;
      }

      return {
        ...prev,
        sourceLanguage: defaultOption.code
      };
    });
  }, [usingSourceDropdown, sourceLanguageOptions, preferredSourceLanguage]);

  useEffect(() => {
    if (!usingTargetDropdown || targetLanguageOptions.length === 0) {
      return;
    }

    setState((prev) => {
      if (prev.targetLanguage) {
        return prev;
      }
      const defaultOption =
        targetLanguageOptions.find((language) => language.code === DEFAULT_TARGET_LANGUAGE) ??
        targetLanguageOptions[0];

      if (!defaultOption || prev.targetLanguage === defaultOption.code) {
        return prev;
      }

      return {
        ...prev,
        targetLanguage: defaultOption.code
      };
    });
  }, [usingTargetDropdown, targetLanguageOptions]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!state.uploadId) {
      setErrorText('Select one of your uploads to continue.');
      return;
    }
    const selectedUpload = uploadOptions.find((upload) => upload.id === state.uploadId);
    if (!selectedUpload) {
      setErrorText('Selected upload could not be found. Refresh and try again.');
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
        const projectTitle = selectedUpload.fileName ?? state.uploadId;
        void upsertUserProject({
          id: projectId,
          title: projectTitle,
          projectType: response.data?.projectType ?? null,
          createdAt: Date.now(),
          savedAt: Date.now()
        }).catch((storeError) => {
          console.warn('Failed to persist project metadata locally.', storeError);
        });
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
            <option value="">Select one of your uploads</option>
            {uploadOptions.map((upload: UploadRecord) => (
              <option key={upload.id} value={upload.id}>
                {upload.fileName || upload.id}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-200">
          Source language
          {usingSourceDropdown ? (
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              value={state.sourceLanguage}
              onChange={(event) =>
                setState((prev) => ({ ...prev, sourceLanguage: event.target.value }))
              }
              disabled={dubbingLanguagesQuery.isLoading && sourceLanguageOptions.length === 0}
            >
              {dubbingLanguagesQuery.isLoading && sourceLanguageOptions.length === 0 ? (
                <option value="">Loading languages…</option>
              ) : (
                <>
                  <option value="">Select source language</option>
                  {sourceLanguageOptions.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name} ({language.code})
                    </option>
                  ))}
                </>
              )}
            </select>
          ) : (
            <input
              type="text"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              value={state.sourceLanguage}
              onChange={(event) =>
                setState((prev) => ({ ...prev, sourceLanguage: event.target.value }))
              }
              placeholder="en-US"
            />
          )}
        </label>
        <label className="text-sm text-slate-200">
          Target language
          {usingTargetDropdown ? (
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              value={state.targetLanguage}
              onChange={(event) =>
                setState((prev) => ({ ...prev, targetLanguage: event.target.value }))
              }
              disabled={dubbingLanguagesQuery.isLoading && targetLanguageOptions.length === 0}
            >
              {dubbingLanguagesQuery.isLoading && targetLanguageOptions.length === 0 ? (
                <option value="">Loading languages…</option>
              ) : (
                <>
                  <option value="">Select target language</option>
                  {targetLanguageOptions.map((language) => (
                    <option key={language.code} value={language.code}>
                      {language.name} ({language.code})
                    </option>
                  ))}
                </>
              )}
            </select>
          ) : (
            <input
              type="text"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              value={state.targetLanguage}
              onChange={(event) =>
                setState((prev) => ({ ...prev, targetLanguage: event.target.value }))
              }
              placeholder="es-ES"
            />
          )}
        </label>
        <p className="text-xs text-slate-500">
          {usingSourceDropdown && usingTargetDropdown
            ? 'Languages are fetched from the Dubbing Languages endpoint. Pick the codes that match your source and target audience.'
            : 'Hint: Use language codes from the Dubbing Languages endpoint (e.g., en-US, es-MX, fr-FR).'}
        </p>
        {dubbingLanguagesQuery.isError && (
          <p className="text-xs text-amber-300">
            Unable to load languages automatically. Enter codes manually.
          </p>
        )}
      </div>

      {errorText && <p className="text-sm text-rose-400">{errorText}</p>}

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Submitting…' : 'Create dubbing project'}
      </Button>
    </form>
  );
};

export default DubbingForm;

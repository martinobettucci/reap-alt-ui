import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import {
  useCreateClipsMutation,
  useNotify,
  useUploadsQuery,
  usePresetsQuery,
  usePresetFavorites,
  useVerifiedUploadsOptions
} from '../../hooks';
import { UploadRecord } from '../../types';
import { upsertUserProject } from '../../storage/sessionProjectsStore';
import { UserPreferences, getDefaultUserPreferences } from '../../storage/preferencesStore';

interface ClipsFormState {
  sourceType: 'upload' | 'youtube';
  uploadId: string;
  sourceUrl: string;
  genre: string;
  exportOrientation: 'landscape' | 'portrait' | 'square';
  exportResolution: number;
  reframeClips: boolean;
  captionsPreset: string;
  enableEmojies: boolean;
  enableHighlights: boolean;
  language: string;
  translationLanguage: string;
}

const defaultState: ClipsFormState = {
  sourceType: 'upload',
  uploadId: '',
  sourceUrl: '',
  genre: 'talking',
  exportOrientation: 'landscape',
  exportResolution: 1080,
  reframeClips: true,
  captionsPreset: '',
  enableEmojies: false,
  enableHighlights: false,
  language: 'en',
  translationLanguage: ''
};

interface ClipsFormProps {
  preferences?: UserPreferences;
}

const ClipsForm: React.FC<ClipsFormProps> = ({ preferences }) => {
  const resolvedPreferences = preferences ?? getDefaultUserPreferences();
  const [state, setState] = useState<ClipsFormState>(() => ({
    ...defaultState,
    captionsPreset: resolvedPreferences.preferredCaptionPreset ?? '',
    exportOrientation: resolvedPreferences.preferredExportOrientation,
    exportResolution: resolvedPreferences.preferredExportResolution,
    language: resolvedPreferences.preferredLanguage || defaultState.language
  }));
  const [errors, setErrors] = useState<string | null>(null);
  const navigate = useNavigate();
  const { success, error } = useNotify();

  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 50, statusFilter: 'all' });
  const presetsQuery = usePresetsQuery({ page: 1, pageSize: 50 });
  const { isFavorite, toggleFavorite } = usePresetFavorites();
  const { uploads: uploadOptions } = useVerifiedUploadsOptions(uploadsQuery.uploads);

  const { mutateAsync, isPending } = useCreateClipsMutation();

  const handleChange = <K extends keyof ClipsFormState>(key: K, value: ClipsFormState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (state.sourceType === 'upload' && !state.uploadId) {
      return 'Select one of your uploads to continue.';
    }
    if (state.sourceType === 'upload') {
      const selectedUpload = uploadOptions.find((upload) => upload.id === state.uploadId);
      if (!selectedUpload) {
        return 'Selected upload could not be found. Refresh and try again.';
      }
    }
    if (state.sourceType === 'youtube' && !state.sourceUrl.trim()) {
      return 'Enter a YouTube source URL.';
    }
    if (state.sourceType === 'youtube' && !state.sourceUrl.startsWith('http')) {
      return 'YouTube URL must be a valid link.';
    }
    return null;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setErrors(validationError);
      return;
    }
    setErrors(null);

    try {
      const payload = {
        uploadId: state.sourceType === 'upload' ? state.uploadId : undefined,
        sourceUrl: state.sourceType === 'youtube' ? state.sourceUrl.trim() : undefined,
        genre: state.genre,
        exportOrientation: state.exportOrientation,
        exportResolution: state.exportResolution,
        reframeClips: state.reframeClips,
        captionsPreset: state.captionsPreset || null,
        enableEmojies: state.enableEmojies,
        enableHighlights: state.enableHighlights,
        language: state.language,
        translationLanguage: state.translationLanguage || null
      };

      const response = await mutateAsync(payload);
      success('Clip project submitted', 'View progress under Projects.');
      const projectId = response.data?.id;
      if (projectId) {
        const selectedUpload =
          state.sourceType === 'upload'
            ? uploadOptions.find((upload) => upload.id === state.uploadId)
            : null;
        const projectTitle =
          state.sourceType === 'upload'
            ? selectedUpload?.fileName ?? state.uploadId
            : state.sourceUrl.trim() || null;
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
      const message = mutationError instanceof Error ? mutationError.message : 'Unable to create clips.';
      error('Clip creation failed', message);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-4 border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-2">
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-100">Source</legend>
          <div className="flex flex-col gap-2 text-sm text-slate-200">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={state.sourceType === 'upload'}
                onChange={() => handleChange('sourceType', 'upload')}
              />
              Verified upload
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={state.sourceType === 'youtube'}
                onChange={() => handleChange('sourceType', 'youtube')}
              />
              YouTube URL
            </label>
          </div>
          {state.sourceType === 'upload' ? (
            <select
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              value={state.uploadId}
              onChange={(event) => handleChange('uploadId', event.target.value)}
            >
              <option value="">Select one of your uploads</option>
              {uploadOptions.map((upload: UploadRecord) => (
                <option key={upload.id} value={upload.id}>
                  {upload.fileName || upload.id}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              value={state.sourceUrl}
              onChange={(event) => handleChange('sourceUrl', event.target.value)}
              placeholder="https://youtube.com/watch?v=..."
            />
          )}
        </fieldset>

        <div className="space-y-3">
          <label className="block text-sm text-slate-200">
            Genre
            <input
              type="text"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              value={state.genre}
              onChange={(event) => handleChange('genre', event.target.value)}
              placeholder="talking"
            />
          </label>
          <label className="block text-sm text-slate-200">
            Captions preset
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              value={state.captionsPreset}
              onChange={(event) => handleChange('captionsPreset', event.target.value)}
            >
              <option value="">None</option>
              {(presetsQuery.data?.data.presets ?? []).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                  {isFavorite(preset.id) ? ' ★' : ''}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-2 text-sm text-slate-200">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.enableEmojies}
                onChange={(event) => handleChange('enableEmojies', event.target.checked)}
              />
              Emojis
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={state.enableHighlights}
                onChange={(event) => handleChange('enableHighlights', event.target.checked)}
              />
              Highlights
            </label>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm text-slate-200">
          Export orientation
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.exportOrientation}
            onChange={(event) => handleChange('exportOrientation', event.target.value as ClipsFormState['exportOrientation'])}
          >
            <option value="landscape">Landscape</option>
            <option value="portrait">Portrait</option>
            <option value="square">Square</option>
          </select>
        </label>
        <label className="text-sm text-slate-200">
          Export resolution
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.exportResolution}
            onChange={(event) => handleChange('exportResolution', Number(event.target.value))}
          >
            {[720, 1080, 1440, 2160].map((resolution) => (
              <option key={resolution} value={resolution}>
                {resolution}p
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-200">
          Language
          <input
            type="text"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.language}
            onChange={(event) => handleChange('language', event.target.value)}
            placeholder="en"
          />
        </label>
        <label className="text-sm text-slate-200">
          Translation language (optional)
          <input
            type="text"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            value={state.translationLanguage}
            onChange={(event) => handleChange('translationLanguage', event.target.value)}
            placeholder="es"
          />
        </label>
      </div>

      {errors && <p className="text-sm text-rose-400">{errors}</p>}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Submitting…' : 'Create clip project'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            setState(defaultState);
            setErrors(null);
          }}
        >
          Reset form
        </Button>
      </div>
    </form>
  );
};

export default ClipsForm;

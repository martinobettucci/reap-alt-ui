import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import Button from '../../components/common/Button';
import {
  useCreateClipsMutation,
  useNotify,
  useUploadsQuery,
  usePresetsQuery,
  usePresetFavorites,
  useVerifiedUploadsOptions,
  useTranslationLanguagesQuery,
  useZodForm
} from '../../hooks';
import { UploadRecord } from '../../types';
import { upsertUserProject } from '../../storage/sessionProjectsStore';
import { UserPreferences, getDefaultUserPreferences } from '../../storage/preferencesStore';

const ClipsFormSchema = z.object({
  sourceType: z.enum(['upload', 'youtube']),
  uploadId: z.string().optional(),
  sourceUrl: z.string().optional(),
  genre: z.string().min(1, 'Genre is required.'),
  exportOrientation: z.enum(['landscape', 'portrait', 'square']),
  exportResolution: z.number().int(),
  reframeClips: z.boolean(),
  captionsPreset: z.string(),
  enableEmojies: z.boolean(),
  enableHighlights: z.boolean(),
  language: z.string().min(1, 'Language is required.'),
  translationLanguage: z.string()
});

type ClipsFormValues = z.infer<typeof ClipsFormSchema>;

const BASE_DEFAULTS: ClipsFormValues = {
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

  const buildDefaultValues = (preferences: UserPreferences): ClipsFormValues => ({
    ...BASE_DEFAULTS,
    captionsPreset: preferences.preferredCaptionPreset ?? '',
    exportOrientation: preferences.preferredExportOrientation,
    exportResolution: preferences.preferredExportResolution,
    enableEmojies: preferences.preferredEmojisEnabled,
    enableHighlights: preferences.preferredHighlightsEnabled,
    language: preferences.preferredClipLanguage || BASE_DEFAULTS.language,
    translationLanguage: preferences.preferredClipTranslationLanguage || BASE_DEFAULTS.translationLanguage
  });

interface ClipsFormProps {
  preferences?: UserPreferences;
}

const ClipsForm: React.FC<ClipsFormProps> = ({ preferences }) => {
  const resolvedPreferences = preferences ?? getDefaultUserPreferences();
  const defaultValues = useMemo(() => buildDefaultValues(resolvedPreferences), [resolvedPreferences]);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting }
  } = useZodForm(ClipsFormSchema, { defaultValues });

  const { mutateAsync, isPending } = useCreateClipsMutation();
  const navigate = useNavigate();
  const { success, error } = useNotify();
  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 50, statusFilter: 'all' });
  const presetsQuery = usePresetsQuery({ page: 1, pageSize: 50 });
  const { isFavorite } = usePresetFavorites();
  const { uploads: uploadOptions } = useVerifiedUploadsOptions(uploadsQuery.uploads);
  const translationLanguagesQuery = useTranslationLanguagesQuery();

  const languageOptions = useMemo(() => {
    if (translationLanguagesQuery.isError || !translationLanguagesQuery.sourceLanguages.length) {
      return [];
    }
    return translationLanguagesQuery.sourceLanguages.map((language) => ({
      value: language.code,
      label: `${language.name} (${language.code})`
    }));
  }, [translationLanguagesQuery.isError, translationLanguagesQuery.sourceLanguages]);

  const translationLanguageOptions = useMemo(() => {
    if (translationLanguagesQuery.isError || !translationLanguagesQuery.targetLanguages.length) {
      return [];
    }
    return translationLanguagesQuery.targetLanguages.map((language) => ({
      value: language.code,
      label: `${language.name} (${language.code})`
    }));
  }, [translationLanguagesQuery.isError, translationLanguagesQuery.targetLanguages]);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const sourceType = watch('sourceType');
  const usingLanguageDropdown = Boolean(languageOptions.length);
  const usingTranslationDropdown = Boolean(translationLanguageOptions.length);

  useEffect(() => {
    if (sourceType === 'upload') {
      clearErrors('sourceUrl');
    } else {
      clearErrors('uploadId');
    }
  }, [clearErrors, sourceType]);

  const onSubmit = handleSubmit(async (values) => {
    clearErrors();
    let selectedUpload: UploadRecord | null = null;

    if (values.sourceType === 'upload') {
      if (!values.uploadId) {
        setError('uploadId', { type: 'manual', message: 'Select one of your uploads to continue.' });
        return;
      }
      selectedUpload = uploadOptions.find((upload) => upload.id === values.uploadId) ?? null;
      if (!selectedUpload) {
        setError('uploadId', { type: 'manual', message: 'Selected upload could not be found. Refresh and try again.' });
        return;
      }
    } else {
      const url = values.sourceUrl?.trim() ?? '';
      if (!url) {
        setError('sourceUrl', { type: 'manual', message: 'Enter a YouTube source URL.' });
        return;
      }
      if (!url.startsWith('http')) {
        setError('sourceUrl', { type: 'manual', message: 'YouTube URL must be a valid link.' });
        return;
      }
    }

    try {
      const payload = {
        uploadId: values.sourceType === 'upload' ? values.uploadId : undefined,
        sourceUrl: values.sourceType === 'youtube' ? values.sourceUrl?.trim() : undefined,
        genre: values.genre,
        exportOrientation: values.exportOrientation,
        exportResolution: values.exportResolution,
        reframeClips: values.reframeClips,
        captionsPreset: values.captionsPreset ? values.captionsPreset : null,
        enableEmojies: values.enableEmojies,
        enableHighlights: values.enableHighlights,
        language: values.language,
        translationLanguage: values.translationLanguage ? values.translationLanguage : null
      };

      const response = await mutateAsync(payload);
      success('Clip project submitted', 'View progress under Projects.');

      const projectId = response.data?.id;
      if (projectId) {
        const projectTitle =
          values.sourceType === 'upload'
            ? selectedUpload?.fileName ?? values.uploadId ?? 'Clip project'
            : values.sourceUrl?.trim() || 'YouTube project';
        const claimPromise = upsertUserProject({
          id: projectId,
          title: projectTitle,
          projectType: response.data?.projectType ?? null,
          createdAt: Date.now(),
          savedAt: Date.now()
        });
        void claimPromise
          .then(() => {
            success('Project claimed', 'This project is now tracked in your browser.');
          })
          .catch((storeError) => {
            console.warn('Failed to persist project metadata locally.', storeError);
          });
        navigate(`/projects/${projectId}`);
      }
    } catch (mutationError) {
      const message = mutationError instanceof Error ? mutationError.message : 'Unable to create clips.';
      error('Clip creation failed', message);
    }
  });

  const presetOptions = useMemo(() => {
    const presets = presetsQuery.data?.data.presets ?? [];
    return presets.map((preset) => ({
      id: preset.id,
      name: preset.name,
      source: preset.source,
      favorite: isFavorite(preset.id)
    }));
  }, [isFavorite, presetsQuery.data?.data.presets]);

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div className="grid gap-4 border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-2">
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-100">Source</legend>
          <div className="flex flex-col gap-2 text-sm text-slate-200">
            <label className="flex items-center gap-2">
              <input type="radio" value="upload" {...register('sourceType')} defaultChecked={sourceType === 'upload'} />
              Verified upload
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" value="youtube" {...register('sourceType')} />
              YouTube URL
            </label>
          </div>
          {sourceType === 'upload' ? (
            <div>
              <select
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                {...register('uploadId')}
              >
                <option value="">Select one of your uploads</option>
                {uploadOptions.map((upload) => (
                  <option key={upload.id} value={upload.id}>
                    {upload.fileName || upload.id}
                  </option>
                ))}
              </select>
              {errors.uploadId && <p className="mt-1 text-xs text-rose-400">{errors.uploadId.message}</p>}
            </div>
          ) : (
            <div>
              <input
                type="text"
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                placeholder="https://youtube.com/watch?v=..."
                {...register('sourceUrl')}
              />
              {errors.sourceUrl && <p className="mt-1 text-xs text-rose-400">{errors.sourceUrl.message}</p>}
            </div>
          )}
        </fieldset>

        <label className="text-sm text-slate-200">
          Genre
          <input
            type="text"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            placeholder="talking"
            {...register('genre')}
          />
          {errors.genre && <p className="mt-1 text-xs text-rose-400">{errors.genre.message}</p>}
        </label>

        <label className="text-sm text-slate-200">
          Export orientation
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
            {...register('exportOrientation')}
          >
            <option value="landscape">Landscape (16:9)</option>
            <option value="portrait">Portrait (9:16)</option>
            <option value="square">Square (1:1)</option>
          </select>
        </label>

        <label className="text-sm text-slate-200">
          Export resolution
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
            {...register('exportResolution', { valueAsNumber: true })}
          >
            {[720, 1080, 1440, 2160].map((resolution) => (
              <option key={resolution} value={resolution}>
                {resolution}p
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" {...register('reframeClips')} />
          Reframe clips automatically
        </label>

        <label className="text-sm text-slate-200">
          Captions preset
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
            {...register('captionsPreset')}
          >
            <option value="">No default</option>
            {presetOptions.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name} {preset.favorite ? '★' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" {...register('enableEmojies')} />
          Enable emojis in captions
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" {...register('enableHighlights')} />
          Enable highlight keywords
        </label>

        <label className="text-sm text-slate-200">
          Primary language
          {usingLanguageDropdown ? (
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              {...register('language')}
            >
              <option value="">Select language</option>
              {languageOptions.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              placeholder="en-US"
              {...register('language')}
            />
          )}
          {errors.language && <p className="mt-1 text-xs text-rose-400">{errors.language.message}</p>}
        </label>

        <label className="text-sm text-slate-200">
          Translation language
          {usingTranslationDropdown ? (
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              {...register('translationLanguage')}
            >
              <option value="">No translation</option>
              {translationLanguageOptions.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              placeholder="es-ES"
              {...register('translationLanguage')}
            />
          )}
        </label>
      </div>

      <Button type="submit" disabled={isPending || isSubmitting}>
        {isPending || isSubmitting ? 'Submitting…' : 'Create clip project'}
      </Button>
    </form>
  );
};

export default ClipsForm;

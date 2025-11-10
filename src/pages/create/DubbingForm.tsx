import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import Button from '../../components/common/Button';
import {
  useCreateDubbingMutation,
  useNotify,
  useUploadsQuery,
  useVerifiedUploadsOptions,
  useDubbingLanguagesQuery,
  useZodForm
} from '../../hooks';
import { UploadRecord } from '../../types';
import { upsertUserProject } from '../../storage/sessionProjectsStore';
import { UserPreferences, getDefaultUserPreferences } from '../../storage/preferencesStore';

const DEFAULT_FALLBACK_SOURCE_LANGUAGE = 'en-US';
const DEFAULT_TARGET_LANGUAGE = 'es-ES';

const DubbingFormSchema = z.object({
  uploadId: z.string(),
  sourceLanguage: z.string().min(1, 'Source language is required.'),
  targetLanguage: z.string().min(1, 'Target language is required.')
});

type DubbingFormValues = z.infer<typeof DubbingFormSchema>;

const BASE_DEFAULTS: DubbingFormValues = {
  uploadId: '',
  sourceLanguage: '',
  targetLanguage: ''
};

interface DubbingFormProps {
  preferences?: UserPreferences;
}

const DubbingForm: React.FC<DubbingFormProps> = ({ preferences }) => {
  const resolvedPreferences = preferences ?? getDefaultUserPreferences();
  const preferredSourceLanguage =
    resolvedPreferences.preferredDubbingSourceLanguage || DEFAULT_FALLBACK_SOURCE_LANGUAGE;
  const preferredTargetLanguage =
    resolvedPreferences.preferredDubbingTargetLanguage || DEFAULT_TARGET_LANGUAGE;

  const defaultValues = useMemo<DubbingFormValues>(
    () => ({
      ...BASE_DEFAULTS,
      sourceLanguage: preferredSourceLanguage,
      targetLanguage: preferredTargetLanguage
    }),
    [preferredSourceLanguage, preferredTargetLanguage]
  );

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    setValue,
    getValues,
    formState: { errors, isSubmitting }
  } = useZodForm(DubbingFormSchema, { defaultValues });

  const { mutateAsync, isPending } = useCreateDubbingMutation();
  const navigate = useNavigate();
  const { success, error } = useNotify();
  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 50, statusFilter: 'all' });
  const { uploads: uploadOptions } = useVerifiedUploadsOptions(uploadsQuery.uploads);
  const dubbingLanguagesQuery = useDubbingLanguagesQuery();

  const sourceLanguageOptions = dubbingLanguagesQuery.sourceLanguages;
  const targetLanguageOptions = dubbingLanguagesQuery.targetLanguages;
  const usingDropdowns = !dubbingLanguagesQuery.isError;

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  useEffect(() => {
    if (!usingDropdowns || !sourceLanguageOptions.length) {
      return;
    }
    const preferredOption =
      sourceLanguageOptions.find((language) => language.code === preferredSourceLanguage) ??
      sourceLanguageOptions.find((language) => language.code === DEFAULT_FALLBACK_SOURCE_LANGUAGE) ??
      sourceLanguageOptions[0];

    if (preferredOption && !getValues('sourceLanguage')) {
      setValue('sourceLanguage', preferredOption.code, { shouldDirty: false });
    }
  }, [getValues, preferredSourceLanguage, setValue, sourceLanguageOptions, usingDropdowns]);

  useEffect(() => {
    if (!usingDropdowns || !targetLanguageOptions.length) {
      return;
    }

    const defaultTarget =
      targetLanguageOptions.find((language) => language.code === preferredTargetLanguage) ??
      targetLanguageOptions[0];

    if (defaultTarget && !getValues('targetLanguage')) {
      setValue('targetLanguage', defaultTarget.code, { shouldDirty: false });
    }
  }, [getValues, setValue, targetLanguageOptions, usingDropdowns, preferredTargetLanguage]);

  const onSubmit = handleSubmit(async (values) => {
    clearErrors();

    const selectedUpload = uploadOptions.find((upload: UploadRecord) => upload.id === values.uploadId);
    if (!selectedUpload) {
      setError('uploadId', { type: 'manual', message: 'Select one of your uploads to continue.' });
      return;
    }

    try {
      const response = await mutateAsync({
        uploadId: values.uploadId,
        sourceLanguage: values.sourceLanguage,
        targetLanguage: values.targetLanguage
      });
      success('Dubbing project submitted', 'View progress under Projects.');

      const projectId = response.data?.id;
      if (projectId) {
        const projectTitle = selectedUpload.fileName ?? values.uploadId;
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
      const message = mutationError instanceof Error ? mutationError.message : 'Unable to create dubbing project.';
      error('Dubbing creation failed', message);
    }
  });

  return (
    <form className="space-y-6" onSubmit={onSubmit}>
      <div className="grid gap-4 border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-2">
        <label className="text-sm text-slate-200">
          Upload
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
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
        </label>

        <label className="text-sm text-slate-200">
          Source language
          {usingDropdowns ? (
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              {...register('sourceLanguage')}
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
              placeholder="en-US"
              {...register('sourceLanguage')}
            />
          )}
          {errors.sourceLanguage && (
            <p className="mt-1 text-xs text-rose-400">{errors.sourceLanguage.message}</p>
          )}
        </label>

        <label className="text-sm text-slate-200">
          Target language
          {usingDropdowns ? (
            <select
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              {...register('targetLanguage')}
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
              placeholder="es-ES"
              {...register('targetLanguage')}
            />
          )}
          {errors.targetLanguage && (
            <p className="mt-1 text-xs text-rose-400">{errors.targetLanguage.message}</p>
          )}
        </label>
      </div>

      <Button type="submit" disabled={isPending || isSubmitting}>
        {isPending || isSubmitting ? 'Submitting…' : 'Create dubbing project'}
      </Button>
    </form>
  );
};

export default DubbingForm;

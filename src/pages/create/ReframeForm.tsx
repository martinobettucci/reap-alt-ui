import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import Button from '../../components/common/Button';
import {
  useCreateReframeMutation,
  useNotify,
  useUploadsQuery,
  useVerifiedUploadsOptions,
  useZodForm
} from '../../hooks';
import { upsertUserProject } from '../../storage/sessionProjectsStore';
import { UserPreferences, getDefaultUserPreferences } from '../../storage/preferencesStore';

const ReframeFormSchema = z.object({
  uploadId: z.string(),
  genre: z.string().min(1, 'Genre is required.'),
  orientation: z.enum(['portrait', 'square']),
  disableAutoSplit: z.boolean()
});

type ReframeFormValues = z.infer<typeof ReframeFormSchema>;

const BASE_DEFAULTS: ReframeFormValues = {
  uploadId: '',
  genre: 'talking',
  orientation: 'portrait',
  disableAutoSplit: false
};

const resolveDefaultOrientation = (preferences: UserPreferences): ReframeFormValues['orientation'] => {
  if (preferences.preferredExportOrientation === 'square') {
    return 'square';
  }
  if (preferences.preferredExportOrientation === 'portrait') {
    return 'portrait';
  }
  return BASE_DEFAULTS.orientation;
};

interface ReframeFormProps {
  preferences?: UserPreferences;
}

const ReframeForm: React.FC<ReframeFormProps> = ({ preferences }) => {
  const resolvedPreferences = preferences ?? getDefaultUserPreferences();
  const defaultValues = useMemo<ReframeFormValues>(
    () => ({
      ...BASE_DEFAULTS,
      orientation: resolveDefaultOrientation(resolvedPreferences)
    }),
    [resolvedPreferences]
  );

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting }
  } = useZodForm(ReframeFormSchema, { defaultValues });

  const { mutateAsync, isPending } = useCreateReframeMutation();
  const navigate = useNavigate();
  const { success, error } = useNotify();
  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 50, statusFilter: 'all' });
  const { uploads: uploadOptions } = useVerifiedUploadsOptions(uploadsQuery.uploads);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = handleSubmit(async (values) => {
    clearErrors('uploadId');

    const selectedUpload = uploadOptions.find((upload) => upload.id === values.uploadId);
    if (!selectedUpload) {
      setError('uploadId', { type: 'manual', message: 'Select one of your uploads to continue.' });
      return;
    }

    try {
      const response = await mutateAsync({
        uploadId: values.uploadId,
        genre: values.genre,
        orientation: values.orientation,
        disableAutoSplit: values.disableAutoSplit
      });

      success('Reframe project submitted', 'View progress under Projects.');

      const projectId = response.data?.id;
      if (projectId) {
        const projectTitle = selectedUpload.fileName ?? values.uploadId;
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
      const message = mutationError instanceof Error ? mutationError.message : 'Unable to create reframe project.';
      error('Reframe creation failed', message);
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
          Orientation
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            {...register('orientation')}
          >
            <option value="portrait">Portrait</option>
            <option value="square">Square</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" {...register('disableAutoSplit')} />
          Disable auto split
        </label>
      </div>

      <Button type="submit" disabled={isPending || isSubmitting}>
        {isPending || isSubmitting ? 'Submitting…' : 'Create reframe project'}
      </Button>
    </form>
  );
};

export default ReframeForm;

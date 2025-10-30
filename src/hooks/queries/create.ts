import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../useApiClient';
import {
  CreateClipsRequest,
  CreateClipsResponse,
  CreateDubbingRequest,
  CreateDubbingResponse,
  CreateReframeRequest,
  CreateReframeResponse
} from '../../types';

const invalidateProjects = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({ queryKey: ['projects'] });
};

export const useCreateClipsMutation = () => {
  const { client, apiKey } = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['create-clips'],
    mutationFn: async (payload: CreateClipsRequest) => {
      if (!apiKey) {
        throw new Error('API key required before creating a project.');
      }

      if (!payload.uploadId && !payload.sourceUrl) {
        throw new Error('Provide either an upload ID or a YouTube source URL.');
      }

      if (payload.uploadId && payload.sourceUrl) {
        throw new Error('Choose a single source: upload ID or YouTube URL—not both.');
      }

      return client.post<CreateClipsResponse>('/create-clips', payload);
    },
    onSuccess: () => invalidateProjects(queryClient)
  });
};

export const useCreateReframeMutation = () => {
  const { client, apiKey } = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['create-reframe'],
    mutationFn: async (payload: CreateReframeRequest) => {
      if (!apiKey) {
        throw new Error('API key required before creating a project.');
      }

      if (!payload.uploadId) {
        throw new Error('Upload ID is required for reframe projects.');
      }

      return client.post<CreateReframeResponse>('/create-reframe', payload);
    },
    onSuccess: () => invalidateProjects(queryClient)
  });
};

export const useCreateDubbingMutation = () => {
  const { client, apiKey } = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['create-dubbing'],
    mutationFn: async (payload: CreateDubbingRequest) => {
      if (!apiKey) {
        throw new Error('API key required before creating a project.');
      }

      if (!payload.uploadId || !payload.sourceLanguage || !payload.targetLanguage) {
        throw new Error('Upload ID, source language, and target language are required.');
      }

      return client.post<CreateDubbingResponse>('/create-dubbing', payload);
    },
    onSuccess: () => invalidateProjects(queryClient)
  });
};

import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../useApiClient';
import {
  CreateUploadUrlRequest,
  CreateUploadUrlResponse,
  UploadRecord,
  UploadsResponse,
  UploadStatus
} from '../../types';
import { ApiError } from '../../api';

type StatusFilter = UploadStatus | 'all';

export interface UseUploadsQueryOptions {
  page: number;
  pageSize: number;
  statusFilter?: StatusFilter;
}

const buildQueryString = (page: number, pageSize: number) =>
  new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize)
  }).toString();

const filterUploads = (uploads: UploadRecord[], filter: StatusFilter) => {
  if (filter === 'all') {
    return uploads;
  }

  return uploads.filter((upload) => upload.status === filter);
};

const computeStatusCounts = (uploads: UploadRecord[]) => {
  return uploads.reduce(
    (acc, upload) => {
      acc[upload.status] += 1;
      return acc;
    },
    {
      upload: 0,
      verified: 0,
      rejected: 0
    } as Record<UploadStatus, number>
  );
};

export const useUploadsQuery = ({
  page,
  pageSize,
  statusFilter = 'all'
}: UseUploadsQueryOptions) => {
  const { client, apiKey } = useApiClient();

  const queryResult = useQuery({
    queryKey: ['uploads', { page, pageSize }],
    enabled: Boolean(apiKey),
    queryFn: async () => {
      const search = buildQueryString(page, pageSize);
      const response = await client.get<UploadsResponse>(`/get-all-uploads?${search}`);
      return response;
    },
    staleTime: 30_000
  });

  const uploads = queryResult.data?.data.uploads ?? [];
  const filteredUploads = useMemo(() => filterUploads(uploads, statusFilter), [uploads, statusFilter]);
  const statusCounts = useMemo(() => computeStatusCounts(uploads), [uploads]);

  return {
    ...queryResult,
    uploads: filteredUploads,
    statusCounts,
    totalUploads: queryResult.data?.data.totalUploads ?? 0,
    currentPage: queryResult.data?.data.currentPage ?? page,
    totalPages: queryResult.data?.data.totalPages ?? 1,
    rateLimit: queryResult.data?.rateLimit
  };
};

export const useCreateUploadUrlMutation = () => {
  const { client, apiKey } = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['create-upload-url'],
    mutationFn: async (payload: CreateUploadUrlRequest) => {
      if (!apiKey) {
        throw new ApiError('A valid API key is required to request an upload URL.', 401);
      }

      return client.post<CreateUploadUrlResponse>('/get-upload-url', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['uploads'] });
    }
  });
};

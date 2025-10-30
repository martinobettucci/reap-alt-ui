import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useApiClient } from '../useApiClient';
import { ApiResponse } from '../../api';
import {
  ProjectClip,
  ProjectClipsResponse,
  ProjectDetails,
  ProjectStatus,
  ProjectStatusResponse,
  ProjectType,
  ProjectSummary,
  ProjectsResponse
} from '../../types';

export interface UseProjectsQueryOptions {
  page: number;
  pageSize: number;
  status?: ProjectStatus | 'all';
  type?: ProjectType | 'all';
  search?: string;
  refetchIntervalMs?: number;
}

const buildProjectsQueryString = (options: UseProjectsQueryOptions) => {
  const params = new URLSearchParams({
    page: String(options.page),
    pageSize: String(options.pageSize)
  });

  if (options.status && options.status !== 'all') {
    params.set('status', options.status);
  }

  if (options.type && options.type !== 'all') {
    params.set('projectType', options.type);
  }

  if (options.search) {
    params.set('search', options.search);
  }

  return params.toString();
};

const filterProjects = (
  projects: ProjectSummary[],
  status: ProjectStatus | 'all' | undefined,
  type: ProjectType | 'all' | undefined,
  search: string | undefined
) => {
  const normalizedStatus = status ?? 'all';
  const normalizedType = type ?? 'all';
  const normalizedSearch = search?.trim().toLowerCase() ?? '';

  return projects.filter((project) => {
    if (normalizedStatus !== 'all' && project.status !== normalizedStatus) {
      return false;
    }

    if (normalizedType !== 'all' && project.projectType !== normalizedType) {
      return false;
    }

    if (normalizedSearch) {
      const titleMatch = project.title?.toLowerCase().includes(normalizedSearch);
      const idMatch = project.id.toLowerCase().includes(normalizedSearch);
      if (!titleMatch && !idMatch) {
        return false;
      }
    }

    return true;
  });
};

export const useProjectsQuery = (options: UseProjectsQueryOptions) => {
  const { client, apiKey } = useApiClient();

  const queryResult = useQuery({
    queryKey: [
      'projects',
      options.page,
      options.pageSize,
      options.status ?? 'all',
      options.type ?? 'all',
      options.search ?? ''
    ],
    enabled: Boolean(apiKey),
    queryFn: async () => {
      const queryString = buildProjectsQueryString(options);
      return client.get<ProjectsResponse>(`/get-all-projects?${queryString}`);
    },
    staleTime: 15_000,
    refetchInterval: (query) => {
      if (!options.refetchIntervalMs) {
        return false;
      }

      const data = query.state.data as ApiResponse<ProjectsResponse> | undefined;
      const remaining = data?.rateLimit?.remaining;
      if (typeof remaining === 'number' && remaining <= 1) {
        return false;
      }

      return options.refetchIntervalMs;
    },
    refetchIntervalInBackground: Boolean(options.refetchIntervalMs)
  });

  const projects = queryResult.data?.data.projects ?? [];
  const filteredProjects = useMemo(
    () => filterProjects(projects, options.status, options.type, options.search),
    [projects, options.status, options.type, options.search]
  );

  return {
    ...queryResult,
    projects: filteredProjects
  };
};

export const useProjectDetailsQuery = (projectId: string | null) => {
  const { client, apiKey } = useApiClient();

  return useQuery({
    queryKey: ['project-details', projectId],
    enabled: Boolean(apiKey && projectId),
    queryFn: async () =>
      client.get<ProjectDetails>(`/get-project-details?projectId=${encodeURIComponent(projectId!)}`),
    staleTime: 10_000
  });
};

interface UseProjectStatusPollingOptions {
  refetchIntervalMs?: number;
  enabled?: boolean;
}

export const useProjectStatusPolling = (
  projectId: string | null,
  { refetchIntervalMs = 5_000, enabled = true }: UseProjectStatusPollingOptions = {}
) => {
  const { client, apiKey } = useApiClient();

  return useQuery({
    queryKey: ['project-status', projectId],
    enabled: Boolean(apiKey && projectId && enabled),
    refetchInterval: (query) => {
      if (!enabled) {
        return false;
      }

      const status = query.state.data?.data.status;
      if (status === 'completed' || status === 'failed' || status === 'cancelled') {
        return false;
      }

      const previousInterval = query.state.dataUpdatedAt ? refetchIntervalMs : refetchIntervalMs;
      return previousInterval;
    },
    refetchIntervalInBackground: true,
    queryFn: async () =>
      client.get<ProjectStatusResponse>(
        `/get-project-status?projectId=${encodeURIComponent(projectId!)}`
      )
  });
};

export interface UseProjectClipsQueryOptions {
  projectId: string | null;
  page?: number;
  pageSize?: number;
}

export const useProjectClipsQuery = ({
  projectId,
  page = 1,
  pageSize = 20
}: UseProjectClipsQueryOptions) => {
  const { client, apiKey } = useApiClient();

  return useQuery({
    queryKey: ['project-clips', projectId, page, pageSize],
    enabled: Boolean(apiKey && projectId),
    queryFn: async () =>
      client.get<ProjectClipsResponse>(
        `/get-project-clips?projectId=${encodeURIComponent(projectId!)}&page=${page}&pageSize=${pageSize}`
      ),
    staleTime: 15_000
  });
};

export const getProjectStatusBadge = (status?: ProjectStatus) => {
  if (!status) {
    return { label: 'Unknown', className: 'bg-slate-700 text-slate-200' };
  }

  switch (status) {
    case 'processing':
      return {
        label: 'Processing',
        className: 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
      };
    case 'completed':
      return {
        label: 'Completed',
        className: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
      };
    case 'failed':
      return { label: 'Failed', className: 'bg-rose-500/15 text-rose-300 border border-rose-500/30' };
    case 'cancelled':
      return {
        label: 'Cancelled',
        className: 'bg-slate-500/20 text-slate-200 border border-slate-500/40'
      };
    default:
      return { label: status, className: 'bg-slate-700 text-slate-200' };
  }
};

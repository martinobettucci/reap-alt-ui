import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApiClient } from '../useApiClient';
import { ApiResponse } from '../../api';
import {
  ProjectClip,
  ProjectClipsResponse,
  ProjectDetails,
  ProjectSummary
} from '../../types';

interface ClipHighlight extends ProjectClip {
  projectId: string;
}

const MAX_CLIP_PROJECTS = 5;
const MAX_ASSET_PROJECTS = 6;

const sanitizeAssetKey = (key: string) => key.replace(/_/g, ' ');

const getAssetLabel = (project: ProjectDetails, key: string) => {
  if (project.projectType === 'dubbing') {
    return key.toLowerCase().includes('audio') ? 'Dubbed audio' : 'Dubbed video';
  }

  if (project.projectType === 'reframe') {
    return key.toLowerCase().includes('thumbnail') ? 'Thumbnail' : 'Reframed video';
  }

  if (project.projectType === 'captions') {
    if (key.toLowerCase().includes('srt')) {
      return 'Captions (SRT)';
    }
    if (key.toLowerCase().includes('vtt')) {
      return 'Captions (VTT)';
    }
    return 'Caption file';
  }

  return sanitizeAssetKey(key);
};

const excludedAssetKeys = new Set(['thumbnail', 'sourceVideo']);

export interface DashboardClipHighlight {
  id: string;
  title: string | null;
  clipUrl: string;
  viralityScore: number | null;
  projectId: string;
  projectTitle: string;
  projectUpdatedAt: number;
  updatedAt: number;
  duration: number;
}

export interface DashboardAssetItem {
  id: string;
  label: string;
  url: string;
  projectId: string;
  projectTitle: string;
  projectType: string;
  updatedAt: number;
}

export interface DashboardResults {
  topClips: DashboardClipHighlight[];
  clipProjectsWithErrors: string[];
  assets: DashboardAssetItem[];
  assetProjectsWithErrors: string[];
  clipsLoading: boolean;
  assetsLoading: boolean;
}

export const useDashboardResults = (projects: ProjectSummary[]): DashboardResults => {
  const { client, apiKey } = useApiClient();

  const projectMap = useMemo(() => {
    return projects.reduce<Record<string, ProjectSummary>>((acc, project) => {
      acc[project.id] = project;
      return acc;
    }, {});
  }, [projects]);

  const clipProjectIds = useMemo(() => {
    return projects
      .filter((project) => project.projectType === 'clipping' && project.status === 'completed')
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CLIP_PROJECTS)
      .map((project) => project.id);
  }, [projects]);

  const assetProjectIds = useMemo(() => {
    return projects
      .filter((project) => project.status === 'completed')
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_ASSET_PROJECTS)
      .map((project) => project.id);
  }, [projects]);

  const topClipsQuery = useQuery({
    queryKey: ['dashboard', 'top-clips', clipProjectIds],
    enabled: Boolean(apiKey && clipProjectIds.length > 0),
    staleTime: 60_000,
    queryFn: async () => {
      const responses = await Promise.allSettled(
        clipProjectIds.map((projectId) =>
          client.get<ProjectClipsResponse>(
            `/get-project-clips?projectId=${encodeURIComponent(projectId)}&page=1&pageSize=20`
          )
        )
      );

      const clipHighlights: ClipHighlight[] = [];
      const failedProjectIds: string[] = [];

      responses.forEach((result, index) => {
        const projectId = clipProjectIds[index];
        if (result.status === 'fulfilled') {
          const clips = result.value.data?.clips ?? [];
          clips.forEach((clip) => {
            clipHighlights.push({
              ...clip,
              projectId
            });
          });
        } else {
          failedProjectIds.push(projectId);
        }
      });

      return { clipHighlights, failedProjectIds };
    }
  });

  const assetsQuery = useQuery({
    queryKey: ['dashboard', 'recent-assets', assetProjectIds],
    enabled: Boolean(apiKey && assetProjectIds.length > 0),
    staleTime: 60_000,
    queryFn: async () => {
      const responses = await Promise.allSettled(
        assetProjectIds.map((projectId) =>
          client.get<ProjectDetails>(
            `/get-project-details?projectId=${encodeURIComponent(projectId)}`
          )
        )
      );

      const assets: DashboardAssetItem[] = [];
      const failedProjectIds: string[] = [];

      responses.forEach((result, index) => {
        const projectId = assetProjectIds[index];
        if (result.status === 'fulfilled') {
          const response = result.value as ApiResponse<ProjectDetails>;
          const project = response.data;

          if (!project) {
            return;
          }

          if (project.urls) {
            Object.entries(project.urls).forEach(([key, value]) => {
              if (!value || excludedAssetKeys.has(key)) {
                return;
              }

              const label = getAssetLabel(project, key);

              assets.push({
                id: `${project.id}-${key}`,
                label,
                url: value,
                projectId: project.id,
                projectTitle: project.title,
                projectType: project.projectType,
                updatedAt: project.updatedAt
              });
            });
          }
        } else {
          failedProjectIds.push(projectId);
        }
      });

      return { assets, failedProjectIds };
    }
  });

  const topClips = useMemo<DashboardClipHighlight[]>(() => {
    if (!topClipsQuery.data) {
      return [];
    }

    const highlights = topClipsQuery.data.clipHighlights.map((clip) => {
      const project = projectMap[clip.projectId];

      return {
        id: clip.id,
        title: clip.title,
        clipUrl: clip.clipUrl,
        viralityScore: clip.viralityScore,
        projectId: clip.projectId,
        projectTitle: project?.title ?? 'Unknown project',
        projectUpdatedAt: project?.updatedAt ?? clip.updatedAt,
        updatedAt: clip.updatedAt,
        duration: clip.duration
      };
    });

    return highlights
      .sort((a, b) => {
        const scoreA = a.viralityScore ?? Number.NEGATIVE_INFINITY;
        const scoreB = b.viralityScore ?? Number.NEGATIVE_INFINITY;
        if (scoreA === scoreB) {
          return b.updatedAt - a.updatedAt;
        }
        return scoreB - scoreA;
      })
      .slice(0, 3);
  }, [topClipsQuery.data, projectMap]);

  const combinedAssets = useMemo<DashboardAssetItem[]>(() => {
    const assetItems = assetsQuery.data?.assets ?? [];
    const clipItems = topClipsQuery.data?.clipHighlights ?? [];

    const clipAssets: DashboardAssetItem[] = clipItems.map((clip) => {
      const project = projectMap[clip.projectId];

      return {
        id: `${clip.id}-clip`,
        label: clip.title ?? 'Clip asset',
        url: clip.clipUrl,
        projectId: clip.projectId,
        projectTitle: project?.title ?? 'Unknown project',
        projectType: 'clipping',
        updatedAt: clip.updatedAt
      };
    });

    return [...assetItems, ...clipAssets]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 6);
  }, [assetsQuery.data, topClipsQuery.data, projectMap]);

  return {
    topClips,
    clipProjectsWithErrors: topClipsQuery.data?.failedProjectIds ?? [],
    assets: combinedAssets,
    assetProjectsWithErrors: assetsQuery.data?.failedProjectIds ?? [],
    clipsLoading: topClipsQuery.isLoading || topClipsQuery.isFetching,
    assetsLoading: assetsQuery.isLoading || assetsQuery.isFetching
  };
};

import React, { useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { Button, RequireApiKey } from '../components';
import {
  getProjectStatusBadge,
  useProjectClipsQuery,
  useProjectDetailsQuery,
  useProjectStatusPolling,
  useNotify
} from '../hooks';
import { ProjectClip, ProjectDetails, ProjectStatus } from '../types';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const formatTimestamp = (unixSeconds: number | null) => {
  if (!unixSeconds) {
    return '—';
  }
  return new Date(unixSeconds * 1000).toLocaleString();
};

const formatDuration = (seconds: number | null) => {
  if (seconds === null || Number.isNaN(seconds)) {
    return '—';
  }
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.round(seconds % 60);
  return `${minutes}m ${remainder}s`;
};

const clipsGridColumns = 'grid gap-4 md:grid-cols-2 xl:grid-cols-3';
const assetActionButtonClasses =
  'inline-flex items-center justify-center rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800/60 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60';

const excludedAssetKeys = new Set(['thumbnail', 'sourceVideo']);

const inferFileExtension = (url: string) => {
  try {
    const withoutQuery = url.split('?')[0];
    const segments = withoutQuery.split('.');
    const extension = segments.pop();
    if (!extension || extension.length > 5) {
      return null;
    }
    return extension.toLowerCase();
  } catch {
    return null;
  }
};

const toTitleCase = (value: string) =>
  value
    .split(/[_-]/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ');

const buildCaptionAssets = (project: ProjectDetails | undefined) => {
  if (!project?.urls) {
    return [];
  }

  return Object.entries(project.urls)
    .filter(([key, value]) => {
      if (!value || excludedAssetKeys.has(key)) {
        return false;
      }
      const extension = inferFileExtension(String(value));
      return (
        (key.toLowerCase().includes('caption') ||
          key.toLowerCase().includes('subtitle') ||
          key.toLowerCase().includes('transcript') ||
          extension === 'srt' ||
          extension === 'vtt') &&
        Boolean(extension)
      );
    })
    .map(([key, value]) => {
      const extension = inferFileExtension(String(value)) ?? 'file';
      return {
        key,
        url: String(value),
        format: extension.toUpperCase(),
        label: toTitleCase(key)
      };
    });
};

const getLanguageName = (code: string) => {
  try {
    const displayNames = new Intl.DisplayNames(['en'], { type: 'language' });
    return displayNames.of(code);
  } catch {
    return undefined;
  }
};

const inferLanguageFromKey = (key: string, project: ProjectDetails | undefined) => {
  const lowerKey = key.toLowerCase();

  const potentialMatches = new Set<string>();
  if (project?.dubbingLanguage) {
    potentialMatches.add(project.dubbingLanguage.toLowerCase());
  }
  project?.translationLanguages?.forEach((language) => potentialMatches.add(language.toLowerCase()));

  for (const match of potentialMatches) {
    if (lowerKey.includes(match)) {
      return match;
    }
  }

  const parts = lowerKey.split(/[_-]/);
  const lastPart = parts[parts.length - 1];
  if (lastPart && lastPart.length >= 2 && lastPart.length <= 5) {
    return lastPart;
  }

  return undefined;
};

const buildDubbingAssets = (project: ProjectDetails | undefined) => {
  if (!project?.urls) {
    return [];
  }

  return Object.entries(project.urls)
    .filter(([key, value]) => {
      if (!value || excludedAssetKeys.has(key)) {
        return false;
      }
      const lowerKey = key.toLowerCase();
      return (
        lowerKey.includes('dub') ||
        lowerKey.includes('audio') ||
        lowerKey.includes('voice') ||
        project.projectType === 'dubbing'
      );
    })
    .map(([key, value]) => {
      const inferredLanguage = inferLanguageFromKey(key, project);
      const languageLabel = inferredLanguage
        ? getLanguageName(inferredLanguage) ?? inferredLanguage.toUpperCase()
        : null;

      return {
        key,
        url: String(value),
        languageLabel,
        label: languageLabel ? `${languageLabel}` : toTitleCase(key)
      };
    });
};

const buildOtherAssets = (project: ProjectDetails | undefined) => {
  if (!project?.urls) {
    return [];
  }

  return Object.entries(project.urls)
    .filter(([key, value]) => {
      if (!value || excludedAssetKeys.has(key)) {
        return false;
      }
      const lowerKey = key.toLowerCase();
      if (project?.projectType === 'dubbing') {
        return false;
      }

      return !(
        lowerKey.includes('dub') ||
        lowerKey.includes('audio') ||
        lowerKey.includes('voice') ||
        lowerKey.includes('caption') ||
        lowerKey.includes('subtitle') ||
        lowerKey.includes('transcript')
      );
    })
    .map(([key, value]) => ({
      key,
      url: String(value),
      label: toTitleCase(key)
    }));
};

const ProjectDetailPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const navigate = useNavigate();
  const { success: notifySuccess, error: notifyError, info: notifyInfo } = useNotify();
  const previousStatusRef = useRef<ProjectStatus | undefined>(undefined);
  const pollTimeoutRef = useRef<number | null>(null);
  const pollStepRef = useRef(0);
  const clipsRefetchedRef = useRef(false);

  const detailsQuery = useProjectDetailsQuery(projectId ?? null);
  const statusQuery = useProjectStatusPolling(projectId ?? null, {
    enabled: Boolean(projectId)
  });

  const project = detailsQuery.data?.data;
  const currentStatus = statusQuery.data?.data.status ?? project?.status;
  const statusBadge = getProjectStatusBadge(currentStatus);
  const captionAssets = useMemo(() => buildCaptionAssets(project), [project]);
  const dubbingAssets = useMemo(() => buildDubbingAssets(project), [project]);
  const otherAssets = useMemo(() => buildOtherAssets(project), [project]);

  const shouldLoadClips = useMemo(() => {
    if (!project) {
      return false;
    }
    if (project.projectType !== 'clipping') {
      return false;
    }
    const status = currentStatus ?? project.status;
    return status === 'completed';
  }, [project, currentStatus]);

  const clipsQuery = useProjectClipsQuery({
    projectId: shouldLoadClips ? projectId ?? null : null,
    page: 1,
    pageSize: 20
  });
  const clipAssetLinks = useMemo(() => {
    const clips = clipsQuery.data?.data?.clips ?? [];
    return clips
      .filter((clip) => Boolean(clip.clipUrl))
      .map((clip) => ({
        id: clip.id,
        label: clip.title ?? 'Clip',
        url: clip.clipUrl
      }));
  }, [clipsQuery.data]);
  const allAssetLinks = useMemo(() => {
    const linkSet = new Set<string>();
    const addLink = (url: string) => {
      if (url) {
        linkSet.add(url);
      }
    };

    captionAssets.forEach((asset) => addLink(asset.url));
    dubbingAssets.forEach((asset) => addLink(asset.url));
    otherAssets.forEach((asset) => addLink(asset.url));
    clipAssetLinks.forEach((asset) => addLink(asset.url));

    return Array.from(linkSet.values());
  }, [captionAssets, dubbingAssets, otherAssets, clipAssetLinks]);
  const reframeAsset = useMemo(() => {
    if (project?.projectType !== 'reframe') {
      return null;
    }
    const url = project.urls?.videoFile;
    if (!url) {
      return null;
    }
    return {
      key: 'videoFile',
      url: String(url),
      label: 'Reframed video'
    };
  }, [project]);
  const additionalAssets = useMemo(() => {
    if (!project) {
      return otherAssets;
    }
    if (project.projectType === 'reframe') {
      return otherAssets.filter((asset) => asset.key !== 'videoFile');
    }
    return otherAssets;
  }, [otherAssets, project]);

  useEffect(() => {
    if (!currentStatus) {
      return;
    }

    const previous = previousStatusRef.current;
    if (!previous || previous !== currentStatus) {
      previousStatusRef.current = currentStatus;

      if (currentStatus === 'completed') {
        notifySuccess('Project completed', 'Outputs are ready to review.');
      } else if (currentStatus === 'failed') {
        notifyError('Project failed', 'Review configuration and try again.');
      }
    }
  }, [currentStatus, notifySuccess, notifyError]);

  useEffect(() => {
    if (!projectId) {
      return;
    }

    if (pollTimeoutRef.current) {
      window.clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = null;
    }

    const terminalStatuses: ProjectStatus[] = ['completed', 'failed', 'cancelled'];

    if (!currentStatus || terminalStatuses.includes(currentStatus)) {
      pollStepRef.current = 0;
      return;
    }

    const intervals = [5000, 15000, 30000, 60000];
    const interval = intervals[Math.min(pollStepRef.current, intervals.length - 1)];

    pollTimeoutRef.current = window.setTimeout(() => {
      statusQuery.refetch();
      pollStepRef.current = Math.min(pollStepRef.current + 1, intervals.length - 1);
    }, interval);

    return () => {
      if (pollTimeoutRef.current) {
        window.clearTimeout(pollTimeoutRef.current);
        pollTimeoutRef.current = null;
      }
    };
  }, [projectId, currentStatus, statusQuery.refetch]);

  useEffect(() => {
    if (currentStatus === 'completed' && shouldLoadClips && !clipsRefetchedRef.current) {
      clipsQuery.refetch();
      clipsRefetchedRef.current = true;
    }
    if (currentStatus && currentStatus !== 'completed') {
      clipsRefetchedRef.current = false;
    }
  }, [currentStatus, shouldLoadClips, clipsQuery.refetch]);
  const handleCopyLink = useCallback(
    async (url: string) => {
      try {
        await navigator.clipboard.writeText(url);
        notifySuccess('Link copied', 'Share the asset URL with collaborators.');
      } catch (error) {
        console.error('Failed to copy asset link', error);
        notifyError('Copy failed', 'Unable to copy asset link. Try again or copy manually.');
      }
    },
    [notifySuccess, notifyError]
  );
  const handleCopyAllAssets = useCallback(async () => {
    if (allAssetLinks.length === 0) {
      notifyInfo('No asset links available', 'Assets will appear once processing completes.');
      return;
    }

    try {
      await navigator.clipboard.writeText(allAssetLinks.join('\n'));
      notifySuccess('Asset links copied', 'All available asset URLs are ready to share.');
    } catch (error) {
      console.error('Failed to copy asset links', error);
      notifyError('Copy failed', 'Unable to copy asset links. Try again or copy manually.');
    }
  }, [allAssetLinks, notifyError, notifyInfo, notifySuccess]);

  const renderClips = (clips: ProjectClip[]) => {
    if (clips.length === 0) {
      return (
        <p className="text-sm text-slate-400">
          No clips available yet. Check back once processing completes.
        </p>
      );
    }

    return (
      <div className={clipsGridColumns}>
        {clips.map((clip) => (
          <div key={clip.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-sm font-semibold text-slate-100">{clip.title ?? 'Clip'}</h4>
                <p className="text-xs text-slate-400">{formatDuration(clip.duration)}</p>
              </div>
              {clip.viralityScore !== null && (
                <span className="inline-flex items-center rounded-full bg-brand-500/15 px-2 py-1 text-xs font-semibold text-brand-200">
                  Score {clip.viralityScore?.toFixed(1)}
                </span>
              )}
            </div>
            <div className="mt-4 space-y-2 text-xs text-slate-400">
              <p>
                <span className="font-semibold text-slate-300">URL:</span>{' '}
                <a
                  href={clip.clipUrl}
                  className="break-all text-brand-300 underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  {clip.clipUrl}
                </a>
              </p>
              <p>
                <span className="font-semibold text-slate-300">Topic:</span> {clip.topic ?? '—'}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {clip.clipUrl ? (
                <a
                  href={clip.clipUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={assetActionButtonClasses}
                >
                  Download
                </a>
              ) : (
                <button
                  type="button"
                  className={assetActionButtonClasses}
                  disabled
                  title="Asset pending completion"
                >
                  Download
                </button>
              )}
              <button
                type="button"
                className={assetActionButtonClasses}
                onClick={() => {
                  if (clip.clipUrl) {
                    handleCopyLink(clip.clipUrl);
                  }
                }}
                disabled={!clip.clipUrl}
                title={!clip.clipUrl ? 'Asset pending completion' : undefined}
              >
                Copy link
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="ghost" onClick={() => navigate(-1)}>
            ← Back to projects
          </Button>
        </div>
        <Button variant="ghost" onClick={openApiModal}>
          Manage API key
        </Button>
      </div>

      <RequireApiKey onRequestKey={openApiModal}>
        {detailsQuery.isLoading ? (
          <div className="space-y-4">
            <div className="h-8 w-64 animate-pulse rounded bg-slate-800/80" />
            <div className="h-32 animate-pulse rounded-xl border border-slate-800 bg-slate-900/70" />
          </div>
        ) : detailsQuery.isError ? (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {detailsQuery.error instanceof Error
              ? detailsQuery.error.message
              : 'Failed to load project details.'}
          </div>
        ) : !project ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-6 text-sm text-slate-300">
            Project not found. It may have been removed or you do not have permission.
          </div>
        ) : (
          <div className="space-y-6">
            <header className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Project</p>
                  <h1 className="mt-1 text-2xl font-semibold text-slate-100">{project.title}</h1>
                  <p className="mt-2 text-sm text-slate-400">ID: {project.id}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`inline-flex items-center rounded-full px-3 py-1 font-medium ${statusBadge.className}`}>
                      {statusBadge.label}
                    </span>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                      Type: {project.projectType}
                    </span>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                      Source: {project.source}
                    </span>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                      Billed: {formatDuration(project.billedDuration)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 text-xs text-slate-300">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                    <p className="text-xs uppercase tracking-wide text-slate-500">Status timeline</p>
                    <ul className="mt-2 space-y-1 text-slate-400">
                      <li>
                        <span className="font-semibold text-slate-200">Created</span>: {formatTimestamp(project.createdAt)}
                      </li>
                      <li>
                        <span className="font-semibold text-slate-200">Last update</span>: {formatTimestamp(project.updatedAt)}
                      </li>
                      <li>
                        <span className="font-semibold text-slate-200">Current status</span>: {statusBadge.label}
                        {statusQuery.isFetching && <span className="ml-2 text-amber-300">Polling…</span>}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </header>

            <section className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-2">
                <h2 className="text-lg font-semibold text-slate-100">Configuration</h2>
                <dl className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-300 md:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Genre</dt>
                    <dd className="mt-1">{project.genre ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Language</dt>
                    <dd className="mt-1">{project.language ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Captions preset</dt>
                    <dd className="mt-1">{project.captionsPreset ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Reframe clips</dt>
                    <dd className="mt-1">{project.reframeClips ? 'Enabled' : 'Disabled'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Export orientation</dt>
                    <dd className="mt-1">{project.exportOrientation ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Export resolution</dt>
                    <dd className="mt-1">{project.exportResolution ?? '—'}</dd>
                  </div>
                </dl>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <h2 className="text-lg font-semibold text-slate-100">Metadata</h2>
                <dl className="mt-4 space-y-2 text-sm text-slate-300">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Topics</dt>
                    <dd className="mt-1">
                      {project.topics && project.topics.length > 0
                        ? project.topics.join(', ')
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Highlights</dt>
                    <dd className="mt-1">{project.enableHighlights ? 'Enabled' : 'Disabled'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Emojis</dt>
                    <dd className="mt-1">{project.enableEmojies ? 'Enabled' : 'Disabled'}</dd>
                  </div>
                </dl>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-100">Outputs</h2>
                  <p className="text-xs text-slate-500">
                    Download or copy asset links generated by this project.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={handleCopyAllAssets}
                    disabled={allAssetLinks.length === 0}
                    title={allAssetLinks.length === 0 ? 'Assets pending completion' : undefined}
                  >
                    Copy all asset links
                  </Button>
                  {clipsQuery.isFetching && shouldLoadClips && (
                    <span className="text-xs text-amber-300">Fetching clips…</span>
                  )}
                </div>
              </div>
              {project.projectType === 'clipping' ? (
                clipsQuery.isError ? (
                  <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {clipsQuery.error instanceof Error
                      ? clipsQuery.error.message
                      : 'Failed to load clips.'}
                  </div>
                ) : clipsQuery.isLoading || clipsQuery.isFetching ? (
                  <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="h-32 animate-pulse rounded-xl border border-slate-800 bg-slate-900/50" />
                    ))}
                  </div>
                ) : shouldLoadClips && clipsQuery.data ? (
                  <div className="mt-4 space-y-4">
                    {renderClips(clipsQuery.data.data.clips)}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-400">
                    Clips will appear here once the project completes.
                  </p>
                )
              ) : (
                <div className="mt-4 space-y-4 text-sm text-slate-300">
                  {project.projectType === 'reframe' && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <h3 className="text-base font-semibold text-slate-100">Reframed video</h3>
                          <p className="mt-1 text-xs text-slate-500">
                            Orientation: {project.exportOrientation ?? '—'} · Resolution:{' '}
                            {project.exportResolution ? `${project.exportResolution}p` : '—'}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {reframeAsset ? (
                            <>
                              <a
                                href={reframeAsset.url}
                                target="_blank"
                                rel="noreferrer"
                                className={assetActionButtonClasses}
                              >
                                Download
                              </a>
                              <button
                                type="button"
                                className={assetActionButtonClasses}
                                onClick={() => handleCopyLink(reframeAsset.url)}
                              >
                                Copy link
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className={assetActionButtonClasses}
                                disabled
                                title="Asset pending completion"
                              >
                                Download
                              </button>
                              <button
                                type="button"
                                className={assetActionButtonClasses}
                                disabled
                                title="Asset pending completion"
                              >
                                Copy link
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {project.projectType === 'dubbing' && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <h3 className="text-base font-semibold text-slate-100">Dubbed tracks</h3>
                      {dubbingAssets.length > 0 ? (
                        <ul className="mt-3 space-y-3">
                          {dubbingAssets.map((asset) => (
                            <li
                              key={asset.key}
                              className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold text-slate-100">
                                    {asset.label}
                                  </p>
                                  <p className="mt-1 break-all text-xs text-slate-500">
                                    {asset.url}
                                  </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <a
                                    href={asset.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={assetActionButtonClasses}
                                  >
                                    Download
                                  </a>
                                  <button
                                    type="button"
                                    className={assetActionButtonClasses}
                                    onClick={() => handleCopyLink(asset.url)}
                                  >
                                    Copy link
                                  </button>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-slate-400">
                          Dubbed assets will appear here once processing completes.
                        </p>
                      )}
                    </div>
                  )}

                  {project.projectType === 'captions' && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <h3 className="text-base font-semibold text-slate-100">Caption files</h3>
                      {captionAssets.length > 0 ? (
                        <div className="mt-3 overflow-x-auto">
                          <table className="min-w-full divide-y divide-slate-800 text-xs">
                            <thead>
                              <tr className="text-left text-slate-400">
                                <th className="px-3 py-2 font-medium">Format</th>
                                <th className="px-3 py-2 font-medium">File</th>
                                <th className="px-3 py-2 font-medium">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800 text-slate-200">
                              {captionAssets.map((asset) => (
                                <tr key={asset.key}>
                                  <td className="px-3 py-2 font-semibold text-slate-100">
                                    {asset.format}
                                  </td>
                                  <td className="px-3 py-2">
                                    <a
                                      href={asset.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="break-all text-brand-300 underline"
                                    >
                                      {asset.label}
                                    </a>
                                  </td>
                                  <td className="px-3 py-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <a
                                        href={asset.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={assetActionButtonClasses}
                                      >
                                        Download
                                      </a>
                                      <button
                                        type="button"
                                        className={assetActionButtonClasses}
                                        onClick={() => handleCopyLink(asset.url)}
                                      >
                                        Copy link
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="mt-2 text-slate-400">
                          Caption files are not yet available. They will surface here when the API delivers
                          asset URLs.
                        </p>
                      )}
                    </div>
                  )}

                  {additionalAssets.length > 0 && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <h3 className="text-base font-semibold text-slate-100">Additional assets</h3>
                      <ul className="mt-3 space-y-2 text-xs text-slate-300">
                        {additionalAssets.map((asset) => (
                          <li
                            key={asset.key}
                            className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-slate-100">{asset.label}</p>
                                <p className="mt-1 break-all text-xs text-slate-500">{asset.url}</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <a
                                  href={asset.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={assetActionButtonClasses}
                                >
                                  Download
                                </a>
                                <button
                                  type="button"
                                  className={assetActionButtonClasses}
                                  onClick={() => handleCopyLink(asset.url)}
                                >
                                  Copy link
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {allAssetLinks.length === 0 && (
                    <p className="text-slate-400">
                      Outputs for this project type will surface automatically as soon as the REAP API returns
                      asset URLs.
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </RequireApiKey>
    </div>
  );
};

export default ProjectDetailPage;

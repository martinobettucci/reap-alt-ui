import React, { useEffect, useMemo, useRef, useCallback, useState } from 'react';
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
import { getViralityBadge } from '../utils';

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

const formatSecondsAsClock = (seconds: number | null) => {
  if (seconds === null || Number.isNaN(seconds)) {
    return '—';
  }
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.round(seconds % 60);
  const paddedSeconds = remainder.toString().padStart(2, '0');
  return `${minutes}:${paddedSeconds}`;
};

const formatBytes = (bytes?: number | null) => {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) {
    return '—';
  }
  if (bytes === 0) {
    return '0 B';
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(1)} ${units[index]}`;
};

const formatBitrate = (bitrate?: number | null) => {
  if (typeof bitrate !== 'number' || Number.isNaN(bitrate)) {
    return '—';
  }
  if (bitrate <= 0) {
    return '—';
  }
  const mbps = bitrate / 1_000_000;
  return `${mbps.toFixed(2)} Mbps`;
};

const formatClipDurationRange = (value: unknown) => {
  if (Array.isArray(value) && value.length === 2) {
    const [min, max] = value;
    if (typeof min === 'number' && typeof max === 'number') {
      return `${Math.round(min)}s–${Math.round(max)}s`;
    }
  }
  if (value && typeof value === 'object' && 'min' in value && 'max' in value) {
    const record = value as { min?: number; max?: number };
    if (typeof record.min === 'number' && typeof record.max === 'number') {
      return `${Math.round(record.min)}s–${Math.round(record.max)}s`;
    }
  }
  return null;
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
  const [clipsExpanded, setClipsExpanded] = useState(false);
  const [captionAssetsExpanded, setCaptionAssetsExpanded] = useState(false);
  const [dubbingAssetsExpanded, setDubbingAssetsExpanded] = useState(false);
  const [otherAssetsExpanded, setOtherAssetsExpanded] = useState(false);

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
  const MAX_COLLAPSED_ITEMS = 4;
  const displayedCaptionAssets = useMemo(
    () => (captionAssetsExpanded ? captionAssets : captionAssets.slice(0, MAX_COLLAPSED_ITEMS)),
    [captionAssets, captionAssetsExpanded]
  );
  const displayedDubbingAssets = useMemo(
    () => (dubbingAssetsExpanded ? dubbingAssets : dubbingAssets.slice(0, MAX_COLLAPSED_ITEMS)),
    [dubbingAssets, dubbingAssetsExpanded]
  );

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
    const links: Array<{ id: string; label: string; url: string }> = [];
    clips.forEach((clip) => {
      if (clip.clipUrl) {
        links.push({
          id: `${clip.id}-clip`,
          label: clip.title ? `${clip.title} (clip)` : 'Clip asset',
          url: clip.clipUrl
        });
      }
      if (clip.clipWithCaptionsUrl) {
        links.push({
          id: `${clip.id}-captions`,
          label: clip.title ? `${clip.title} (captions)` : 'Clip with captions',
          url: clip.clipWithCaptionsUrl
        });
      }
    });
    return links;
  }, [clipsQuery.data]);
  const detailsRateLimit = detailsQuery.data?.rateLimit;
  const statusRateLimit = statusQuery.data?.rateLimit;
  const clipsRateLimit = clipsQuery.data?.rateLimit;
  const statusRateLimited = statusRateLimit?.remaining === 0;
  const detailsRateLimited = detailsRateLimit?.remaining === 0;
  const clipsRateLimited = clipsRateLimit?.remaining === 0;
  const primaryAssets = useMemo(() => {
    if (!project) {
      return [];
    }

    const assets: Array<{ key: string; label: string; url: string }> = [];

    if (project.sourceVideo) {
      assets.push({
        key: 'sourceVideo',
        label: 'Source video',
        url: project.sourceVideo
      });
    }

    if (project.urls?.videoFile) {
      assets.push({
        key: 'videoFile',
        label: 'Processed video',
        url: String(project.urls.videoFile)
      });
    }

    if (project.urls?.audioFile) {
      assets.push({
        key: 'audioFile',
        label: 'Processed audio',
        url: String(project.urls.audioFile)
      });
    }

    return assets;
  }, [project]);

  const allAssetLinks = useMemo(() => {
    const linkSet = new Set<string>();
    const addLink = (url: string) => {
      if (url) {
        linkSet.add(url);
      }
    };

    primaryAssets.forEach((asset) => addLink(asset.url));
    captionAssets.forEach((asset) => addLink(asset.url));
    dubbingAssets.forEach((asset) => addLink(asset.url));
    otherAssets.forEach((asset) => addLink(asset.url));
    clipAssetLinks.forEach((asset) => addLink(asset.url));

    return Array.from(linkSet.values());
  }, [primaryAssets, captionAssets, dubbingAssets, otherAssets, clipAssetLinks]);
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
    const primaryKeys = new Set(primaryAssets.map((asset) => asset.key));
    return otherAssets.filter((asset) => !primaryKeys.has(asset.key));
  }, [otherAssets, primaryAssets, project]);
  const displayedAdditionalAssets = useMemo(
    () =>
      otherAssetsExpanded
        ? additionalAssets
        : additionalAssets.slice(0, MAX_COLLAPSED_ITEMS),
    [additionalAssets, otherAssetsExpanded]
  );
  const clipDurationRanges = useMemo(() => {
    if (!project?.clipDurations) {
      return [];
    }
    return project.clipDurations
      .map((value) => formatClipDurationRange(value))
      .filter((value): value is string => Boolean(value));
  }, [project?.clipDurations]);
  const translationLanguageLabels = useMemo(() => {
    if (!project?.translationLanguages || project.translationLanguages.length === 0) {
      return [];
    }
    return project.translationLanguages.map((code) => {
      const name = getLanguageName(code);
      return name ? `${name} (${code})` : code;
    });
  }, [project?.translationLanguages]);
  const projectMetadata = useMemo(() => {
    if (!project?.metadata) {
      return null;
    }
    return project.metadata as {
      width?: number;
      height?: number;
      aspectRatio?: string;
      size?: number;
      bitrate?: number;
      fps?: number;
      duration?: number;
      codec?: string;
      codecFullName?: string;
      format?: string;
      formatFullName?: string;
      rotation?: number;
      resolution?: number;
    };
  }, [project?.metadata]);
  const enableEmojis = project?.enableEmojies ?? project?.enableEmojis ?? false;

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
  useEffect(() => {
    setClipsExpanded(false);
    setCaptionAssetsExpanded(false);
    setDubbingAssetsExpanded(false);
    setOtherAssetsExpanded(false);
  }, [projectId]);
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

    const visibleClips = clipsExpanded ? clips : clips.slice(0, 6);

    return (
      <>
        <div className={clipsGridColumns}>
          {visibleClips.map((clip) => {
            const clipMetadata = (clip.metadata ?? null) as {
              width?: number;
              height?: number;
              aspectRatio?: string;
              size?: number;
              bitrate?: number;
              fps?: number;
              resolution?: number;
            } | null;
            const clipEnableEmojis = clip.enableEmojies ?? clip.enableEmojis ?? false;
            const clipTranslations = clip.translationLanguages ?? [];
            const captionsUrl = clip.clipWithCaptionsUrl ?? null;
            const viralityBadge = getViralityBadge(clip.viralityScore);
            const hasViralityScore =
              typeof clip.viralityScore === 'number' && !Number.isNaN(clip.viralityScore);
            return (
              <div key={clip.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-100">{clip.title ?? 'Clip'}</h4>
                    <p className="text-xs text-slate-400">{formatDuration(clip.duration)}</p>
                  </div>
                  {hasViralityScore && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${viralityBadge.className}`}
                      title={`${viralityBadge.description} (score ${clip.viralityScore?.toFixed(1)})`}
                    >
                      {viralityBadge.label}
                      <span className="text-[11px] font-normal text-slate-200/80">
                        {clip.viralityScore?.toFixed(1)}
                      </span>
                    </span>
                  )}
                </div>
                <div className="mt-4 space-y-2 text-xs text-slate-400">
                  <div>
                    <span className="font-semibold text-slate-300">Primary URL:</span>{' '}
                    {clip.clipUrl ? (
                      <a
                        href={clip.clipUrl}
                        className="break-all text-brand-300 underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {clip.clipUrl}
                      </a>
                    ) : (
                      '—'
                    )}
                  </div>
                  {clip.clipUrl && (
                    <video
                      controls
                      preload="metadata"
                      playsInline
                      src={clip.clipUrl}
                      className="w-full rounded-lg border border-slate-800 bg-slate-950"
                    >
                      Your browser does not support the video element.
                    </video>
                  )}
                  {captionsUrl && (
                    <p>
                      <span className="font-semibold text-slate-300">Captions URL:</span>{' '}
                      <a
                        href={captionsUrl}
                        className="break-all text-brand-300 underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        {captionsUrl}
                      </a>
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-slate-300">Topic:</span> {clip.topic ?? '—'}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-300">Caption:</span> {clip.caption ?? '—'}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-300">Language:</span> {clip.language ?? '—'}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-300">Translations:</span>{' '}
                    {clipTranslations.length > 0 ? clipTranslations.join(', ') : '—'}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-300">Window:</span>{' '}
                    {`${formatSecondsAsClock(clip.startTime)} → ${formatSecondsAsClock(clip.endTime)}`}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-300">Orientation &amp; quality:</span>{' '}
                    {(clip.exportOrientation ?? 'Default').toString()} ·{' '}
                    {clip.exportResolution ? `${clip.exportResolution}p` : 'Original resolution'}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-300">Captions:</span>{' '}
                    {clip.enableCaptions ? 'Enabled' : 'Disabled'}
                    {clip.captionsPreset ? ` • ${clip.captionsPreset}` : ''}
                    {clipEnableEmojis || clip.enableHighlights ? (
                      <>
                        {' '}
                        (
                        {[clipEnableEmojis ? 'Emojis' : null, clip.enableHighlights ? 'Highlights' : null]
                          .filter(Boolean)
                          .join(', ')}
                        )
                      </>
                    ) : null}
                  </p>
                </div>
                {clipMetadata && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    {typeof clipMetadata.width === 'number' &&
                      typeof clipMetadata.height === 'number' && (
                        <span>
                          {clipMetadata.width}×{clipMetadata.height}
                        </span>
                      )}
                    {typeof clipMetadata.aspectRatio === 'string' && (
                      <span>Aspect {clipMetadata.aspectRatio}</span>
                    )}
                    {typeof clipMetadata.resolution === 'number' && (
                      <span>{clipMetadata.resolution}p</span>
                    )}
                    {typeof clipMetadata.fps === 'number' && <span>{clipMetadata.fps} fps</span>}
                    {typeof clipMetadata.bitrate === 'number' && (
                      <span>{formatBitrate(clipMetadata.bitrate)}</span>
                    )}
                    {typeof clipMetadata.size === 'number' && (
                      <span>{formatBytes(clipMetadata.size)}</span>
                    )}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {clip.clipUrl ? (
                    <a
                      href={clip.clipUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={assetActionButtonClasses}
                    >
                      Download clip
                    </a>
                  ) : (
                    <button
                      type="button"
                      className={assetActionButtonClasses}
                      disabled
                      title="Asset pending completion"
                    >
                      Download clip
                    </button>
                  )}
                  {clip.clipUrl && (
                    <button
                      type="button"
                      className={assetActionButtonClasses}
                      onClick={() => handleCopyLink(clip.clipUrl)}
                    >
                      Copy clip link
                    </button>
                  )}
                  {captionsUrl && (
                    <>
                      <a
                        href={captionsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={assetActionButtonClasses}
                      >
                        Download captions clip
                      </a>
                      <button
                        type="button"
                        className={assetActionButtonClasses}
                        onClick={() => handleCopyLink(captionsUrl)}
                      >
                        Copy captions link
                      </button>
                    </>
                  )}
                </div>
                <div className="mt-4 text-[11px] text-slate-500">
                  Created {formatTimestamp(clip.createdAt)} • Updated {formatTimestamp(clip.updatedAt)}
                </div>
              </div>
          );
          })}
        </div>
        {clips.length > visibleClips.length && (
          <div className="mt-4 text-center">
            <Button variant="ghost" onClick={() => setClipsExpanded(true)}>
              Show all {clips.length} clips
            </Button>
          </div>
        )}
        {clipsExpanded && clips.length > 6 && (
          <div className="mt-2 text-center">
            <Button variant="ghost" onClick={() => setClipsExpanded(false)}>
              Collapse clips
            </Button>
          </div>
        )}
      </>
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
          <div className="space-y-6">
            <div className="h-8 w-64 animate-pulse rounded bg-slate-800/80" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
              <div className="space-y-4">
                <div className="aspect-video animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60" />
                <div className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60" />
              </div>
              <div className="space-y-4">
                <div className="h-20 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60" />
                <div className="h-24 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60" />
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-20 animate-pulse rounded-xl border border-slate-800 bg-slate-900/50" />
                ))}
              </div>
            </div>
          </div>
        ) : detailsQuery.isError ? (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <p>
              {detailsQuery.error instanceof Error
                ? detailsQuery.error.message
                : 'Failed to load project details.'}
            </p>
            <Button
              variant="ghost"
              className="mt-3 px-3 text-xs text-rose-100"
              onClick={() => detailsQuery.refetch()}
            >
              Retry request
            </Button>
          </div>
        ) : !project ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 px-4 py-6 text-sm text-slate-300">
            Project not found. It may have been removed or you do not have permission.
          </div>
        ) : (
          <div className="space-y-6">
            <header className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60">
                    {project.thumbnail ? (
                      <img
                        src={project.thumbnail}
                        alt=""
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex aspect-video w-full items-center justify-center text-sm text-slate-500">
                        No thumbnail available
                      </div>
                    )}
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs text-slate-400">
                    <p className="text-[11px] uppercase tracking-wide text-slate-500">
                      Technical snapshot
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                        Type: {project.projectType}
                      </span>
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300 capitalize">
                        Source: {project.source}
                      </span>
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                        Billed: {formatDuration(project.billedDuration)}
                      </span>
                    </div>
                    {projectMetadata && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        {typeof projectMetadata.width === 'number' &&
                          typeof projectMetadata.height === 'number' && (
                            <span>
                              {projectMetadata.width}×{projectMetadata.height}
                            </span>
                          )}
                        {typeof projectMetadata.aspectRatio === 'string' && (
                          <span>Aspect {projectMetadata.aspectRatio}</span>
                        )}
                        {typeof projectMetadata.resolution === 'number' && (
                          <span>{projectMetadata.resolution}p</span>
                        )}
                        {typeof projectMetadata.fps === 'number' && (
                          <span>{projectMetadata.fps} fps</span>
                        )}
                        {typeof projectMetadata.bitrate === 'number' && (
                          <span>{formatBitrate(projectMetadata.bitrate)}</span>
                        )}
                        {typeof projectMetadata.size === 'number' && (
                          <span>{formatBytes(projectMetadata.size)}</span>
                        )}
                        {typeof projectMetadata.codec === 'string' && (
                          <span>{projectMetadata.codec.toUpperCase()}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">Project</p>
                    <h1 className="mt-1 text-2xl font-semibold text-slate-100">{project.title}</h1>
                    <p className="mt-2 text-sm text-slate-400">ID: {project.id}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 font-medium ${statusBadge.className}`}>
                        {statusBadge.label}
                      </span>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                        Created: {formatTimestamp(project.createdAt)}
                      </span>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-slate-300">
                        Updated: {formatTimestamp(project.updatedAt)}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs text-slate-300">
                    <p className="text-[11px] uppercase tracking-wide text-slate-500">Status timeline</p>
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
                    {(statusRateLimited || detailsRateLimited) && (
                      <p className="mt-3 inline-flex items-center rounded-full bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-200">
                        API rate limit reached — automatic refresh paused. Retry after the reset window.
                      </p>
                    )}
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
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Primary language</dt>
                    <dd className="mt-1">{project.language ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Translation languages</dt>
                    <dd className="mt-1">
                      {translationLanguageLabels.length > 0
                        ? translationLanguageLabels.join(', ')
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">
                      Translate transcription
                    </dt>
                    <dd className="mt-1">{project.translateTranscription ? 'Enabled' : 'Disabled'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Dubbing language</dt>
                    <dd className="mt-1">{project.dubbingLanguage ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Captions</dt>
                    <dd className="mt-1">
                      {project.enableCaptions ? 'Enabled' : 'Disabled'}
                      {project.captionsPreset ? ` • ${project.captionsPreset}` : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Caption extras</dt>
                    <dd className="mt-1">
                      {enableEmojis || project.enableHighlights
                        ? [enableEmojis ? 'Emojis' : null, project.enableHighlights ? 'Highlights' : null]
                            .filter(Boolean)
                            .join(', ')
                        : 'None'}
                    </dd>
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
                    <dd className="mt-1">{project.exportResolution ? `${project.exportResolution}p` : '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Clip duration presets</dt>
                    <dd className="mt-1">
                      {clipDurationRanges.length > 0 ? clipDurationRanges.join(', ') : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-slate-500">Selected window</dt>
                    <dd className="mt-1">
                      {typeof project.selectedStart === 'number' || typeof project.selectedEnd === 'number'
                        ? `${typeof project.selectedStart === 'number' ? formatSecondsAsClock(project.selectedStart) : 'Start'} → ${
                            typeof project.selectedEnd === 'number' ? formatSecondsAsClock(project.selectedEnd) : 'End'
                          }`
                        : 'Full video'}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <h2 className="text-lg font-semibold text-slate-100">Content insights</h2>
                <div className="mt-4 space-y-4 text-sm text-slate-300">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">Topics</p>
                    {project.topics && project.topics.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {project.topics.map((topic) => (
                          <span
                            key={topic}
                            className="rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-0.5 text-[11px] text-slate-200"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-500">No topics provided by the API.</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2 text-xs text-slate-400">
                    <span>Highlights: {project.enableHighlights ? 'Enabled' : 'Disabled'}</span>
                    <span>Emojis: {enableEmojis ? 'Enabled' : 'Disabled'}</span>
                    <span>Captions: {project.enableCaptions ? 'Enabled' : 'Disabled'}</span>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
                <h2 className="text-lg font-semibold text-slate-100">Technical metadata</h2>
                {projectMetadata ? (
                  <dl className="mt-4 space-y-2 text-sm text-slate-300">
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">Dimensions</dt>
                      <dd className="mt-1">
                        {typeof projectMetadata.width === 'number' &&
                        typeof projectMetadata.height === 'number'
                          ? `${projectMetadata.width}×${projectMetadata.height}`
                          : '—'}
                        {typeof projectMetadata.aspectRatio === 'string'
                          ? ` • ${projectMetadata.aspectRatio}`
                          : ''}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">Frame rate</dt>
                      <dd className="mt-1">
                        {typeof projectMetadata.fps === 'number' ? `${projectMetadata.fps} fps` : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">Bitrate</dt>
                      <dd className="mt-1">{formatBitrate(projectMetadata.bitrate)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">File size</dt>
                      <dd className="mt-1">{formatBytes(projectMetadata.size)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">Codec</dt>
                      <dd className="mt-1">
                        {projectMetadata.codecFullName ??
                          projectMetadata.codec ??
                          '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">Format</dt>
                      <dd className="mt-1">
                        {projectMetadata.formatFullName ??
                          projectMetadata.format ??
                          '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">Duration</dt>
                      <dd className="mt-1">{formatDuration(projectMetadata.duration ?? null)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs uppercase tracking-wide text-slate-500">Rotation</dt>
                      <dd className="mt-1">
                        {typeof projectMetadata.rotation === 'number'
                          ? `${projectMetadata.rotation}°`
                          : '—'}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">
                    No technical metadata reported for this project.
                  </p>
                )}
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
              {(clipsRateLimited || detailsRateLimited) && (
                <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  Asset data may be stale until the API rate limit resets. Try refreshing later for the latest outputs.
                </div>
              )}
              {primaryAssets.length > 0 && (
                <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300">
                  <h3 className="text-base font-semibold text-slate-100">Primary assets</h3>
                  <ul className="mt-3 space-y-2">
                    {primaryAssets.map((asset) => {
                      const isProcessedVideo = asset.key === 'videoFile';
                      const isProcessedAudio = asset.key === 'audioFile';
                      return (
                        <li
                          key={asset.key}
                          className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-950/40 p-3 md:flex-row md:items-start md:justify-between md:gap-4"
                        >
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-100">{asset.label}</p>
                            <p className="mt-1 break-all text-[11px] text-slate-500">{asset.url}</p>
                            {isProcessedVideo && (
                              <video
                                controls
                                preload="metadata"
                                playsInline
                                src={asset.url}
                                className="mt-3 w-full max-w-xl rounded-lg border border-slate-800 bg-slate-950"
                              >
                                Your browser does not support the video element.
                              </video>
                            )}
                            {isProcessedAudio && (
                              <audio
                                controls
                                preload="metadata"
                                src={asset.url}
                                className="mt-3 w-full max-w-xl"
                              >
                                Your browser does not support the audio element.
                              </audio>
                            )}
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
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {project.projectType === 'clipping' ? (
                clipsQuery.isError ? (
                  <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    <p>
                      {clipsQuery.error instanceof Error
                        ? clipsQuery.error.message
                        : 'Failed to load clips.'}
                    </p>
                    <Button
                      variant="ghost"
                      className="mt-3 px-3 text-xs text-rose-100"
                      onClick={() => clipsQuery.refetch()}
                    >
                      Retry clip fetch
                    </Button>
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
                        <>
                          <ul className="mt-3 space-y-3">
                            {displayedDubbingAssets.map((asset) => (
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
                          {dubbingAssets.length > displayedDubbingAssets.length && (
                            <div className="mt-3 text-center">
                              <Button variant="ghost" onClick={() => setDubbingAssetsExpanded(true)}>
                                Show all {dubbingAssets.length} dubbed assets
                              </Button>
                            </div>
                          )}
                          {dubbingAssetsExpanded && dubbingAssets.length > MAX_COLLAPSED_ITEMS && (
                            <div className="mt-2 text-center">
                              <Button variant="ghost" onClick={() => setDubbingAssetsExpanded(false)}>
                                Collapse dubbed assets
                              </Button>
                            </div>
                          )}
                        </>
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
                        <>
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
                                {displayedCaptionAssets.map((asset) => (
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
                          {captionAssets.length > displayedCaptionAssets.length && (
                            <div className="mt-3 text-center">
                              <Button variant="ghost" onClick={() => setCaptionAssetsExpanded(true)}>
                                Show all {captionAssets.length} caption files
                              </Button>
                            </div>
                          )}
                          {captionAssetsExpanded && captionAssets.length > MAX_COLLAPSED_ITEMS && (
                            <div className="mt-2 text-center">
                              <Button variant="ghost" onClick={() => setCaptionAssetsExpanded(false)}>
                                Collapse caption files
                              </Button>
                            </div>
                          )}
                        </>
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
                        {displayedAdditionalAssets.map((asset) => (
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
                      {additionalAssets.length > displayedAdditionalAssets.length && (
                        <div className="mt-3 text-center">
                          <Button variant="ghost" onClick={() => setOtherAssetsExpanded(true)}>
                            Show all {additionalAssets.length} assets
                          </Button>
                        </div>
                      )}
                      {otherAssetsExpanded && additionalAssets.length > MAX_COLLAPSED_ITEMS && (
                        <div className="mt-2 text-center">
                          <Button variant="ghost" onClick={() => setOtherAssetsExpanded(false)}>
                            Collapse assets
                          </Button>
                        </div>
                      )}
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

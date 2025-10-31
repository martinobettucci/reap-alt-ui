import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import Button from '../components/common/Button';
import {
  getProjectStatusBadge,
  useProjectsQuery,
  useUploadsQuery,
  useDashboardResults,
  useNotify
} from '../hooks';
import { ProjectSummary } from '../types';
import { getViralityBadge } from '../utils';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const DashboardPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();

  const [autoRefreshMs, setAutoRefreshMs] = useState<number | undefined>(60_000);

  const projectsQuery = useProjectsQuery({
    page: 1,
    pageSize: 50,
    status: 'all',
    type: 'all',
    search: '',
    refetchIntervalMs: autoRefreshMs
  });

  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 20, statusFilter: 'upload' });

  const projects = projectsQuery.projects;
  const now = Date.now();
  const oneDayMs = 86_400_000;
  const notify = useNotify();
  const dashboardResults = useDashboardResults(projects);

  const metrics = useMemo(() => {
    const processing = projects.filter((project) => project.status === 'processing').length;
    const completed = projects.filter(
      (project) => project.status === 'completed' && now - project.updatedAt * 1000 <= oneDayMs
    ).length;
    const failed = projects.filter(
      (project) => project.status === 'failed' && now - project.updatedAt * 1000 <= oneDayMs
    ).length;
    const pendingUploads = uploadsQuery.uploads?.length ?? 0;

    return [
      { label: 'Active projects', value: processing },
      { label: 'Completed (24h)', value: completed },
      { label: 'Failed (24h)', value: failed },
      { label: 'Pending uploads', value: pendingUploads }
    ];
  }, [projects, uploadsQuery.uploads, now, oneDayMs]);

  const recentActivity = useMemo(() => {
    return [...projects]
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, 6);
  }, [projects]);

  const projectRateLimit = projectsQuery.data?.rateLimit;
  const uploadsRateLimit = uploadsQuery.rateLimit;
  const approachingLimit = Boolean(
    (projectRateLimit && projectRateLimit.remaining <= 2) ||
      (uploadsRateLimit && uploadsRateLimit.remaining <= 2)
  );
  const limitExhausted = Boolean(
    (projectRateLimit && projectRateLimit.remaining === 0) ||
      (uploadsRateLimit && uploadsRateLimit.remaining === 0)
  );

  useEffect(() => {
    if (limitExhausted) {
      setAutoRefreshMs(undefined);
    } else if (!autoRefreshMs) {
      setAutoRefreshMs(60_000);
    }
  }, [limitExhausted, autoRefreshMs]);

  const handleRefresh = () => {
    projectsQuery.refetch();
    uploadsQuery.refetch();
  };

  const handleCopyLink = useCallback(
    async (url: string) => {
      try {
        await navigator.clipboard.writeText(url);
        notify.success('Link copied', 'Share the asset URL with collaborators.');
      } catch (error) {
        console.error('Failed to copy asset link', error);
        notify.error('Copy failed', 'Unable to copy asset link. Try again or copy manually.');
      }
    },
    [notify]
  );

  const actionLinkClass =
    'inline-flex items-center justify-center rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800/60 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-950';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-100">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-400">
          Monitor project activity, track automation jobs, and jump into common actions.
        </p>
      </div>
      <RequireApiKey onRequestKey={openApiModal}>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" onClick={handleRefresh} disabled={projectsQuery.isFetching || uploadsQuery.isFetching || limitExhausted}>
            {projectsQuery.isFetching || uploadsQuery.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
          <Button variant="ghost" onClick={openApiModal}>
            Manage API key
          </Button>
          {limitExhausted && (
            <span className="text-xs font-medium text-amber-300">
              Auto-refresh paused — waiting for rate limit reset.
            </span>
          )}
          {approachingLimit && !limitExhausted && (
            <span className="text-xs text-amber-300">
              Approaching rate limit. Automatic refresh pauses when limits are exhausted.
            </span>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <div key={metric.label} className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm">
              <p className="text-sm text-slate-400">{metric.label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">
                {projectsQuery.isLoading ? '—' : metric.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-100">Top clips</h3>
              {dashboardResults.clipsLoading && (
                <span className="text-xs text-amber-300">Loading clips…</span>
              )}
            </div>
            {dashboardResults.clipProjectsWithErrors.length > 0 && (
              <p className="mt-3 text-xs text-amber-300">
                Unable to load clips for {dashboardResults.clipProjectsWithErrors.length} project
                {dashboardResults.clipProjectsWithErrors.length > 1 ? 's' : ''}. Refresh to retry.
              </p>
            )}
            {dashboardResults.clipsLoading ? (
              <ul className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <li
                    key={index}
                    className="h-24 animate-pulse rounded-lg border border-slate-800 bg-slate-900/60"
                  />
                ))}
              </ul>
            ) : dashboardResults.topClips.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                No clip highlights yet. Completed clipping projects will surface here with virality scores.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {dashboardResults.topClips.map((clip) => {
                  const hasScore =
                    typeof clip.viralityScore === 'number' && !Number.isNaN(clip.viralityScore);
                  const viralityBadge = getViralityBadge(clip.viralityScore);

                  return (
                    <li
                      key={clip.id}
                      className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-200"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-100">{clip.title ?? 'Clip'}</p>
                          <p className="text-xs text-slate-400">{clip.projectTitle}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            Updated {new Date(clip.updatedAt * 1000).toLocaleString()}
                          </p>
                        </div>
                        {hasScore && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${viralityBadge.className}`}
                            title={`${viralityBadge.description} (score ${clip.viralityScore!.toFixed(1)})`}
                          >
                            {viralityBadge.label}
                            <span className="text-[11px] font-normal text-slate-200/80">
                              {clip.viralityScore!.toFixed(1)}
                            </span>
                          </span>
                        )}
                      </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={clip.clipUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={actionLinkClass}
                      >
                        Download
                      </a>
                      <button
                        type="button"
                        className={actionLinkClass}
                        onClick={() => handleCopyLink(clip.clipUrl)}
                      >
                        Copy link
                      </button>
                    </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-100">Recent assets</h3>
              {dashboardResults.assetsLoading && (
                <span className="text-xs text-amber-300">Loading assets…</span>
              )}
            </div>
            {dashboardResults.assetProjectsWithErrors.length > 0 && (
              <p className="mt-3 text-xs text-amber-300">
                Could not load assets for {dashboardResults.assetProjectsWithErrors.length} project
                {dashboardResults.assetProjectsWithErrors.length > 1 ? 's' : ''}. Try refreshing.
              </p>
            )}
            {dashboardResults.assetsLoading ? (
              <ul className="mt-4 space-y-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <li
                    key={index}
                    className="h-24 animate-pulse rounded-lg border border-slate-800 bg-slate-900/60"
                  />
                ))}
              </ul>
            ) : dashboardResults.assets.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                Completed outputs will appear here once assets are available for download.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {dashboardResults.assets.map((asset) => (
                  <li
                    key={asset.id}
                    className="flex flex-col gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-4 text-sm text-slate-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-100">{asset.label}</p>
                        <p className="text-xs text-slate-400">{asset.projectTitle}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Updated {new Date(asset.updatedAt * 1000).toLocaleString()}
                        </p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200 capitalize">
                        {asset.projectType}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={asset.url}
                        target="_blank"
                        rel="noreferrer"
                        className={actionLinkClass}
                      >
                        Download
                      </a>
                      <button
                        type="button"
                        className={actionLinkClass}
                        onClick={() => handleCopyLink(asset.url)}
                      >
                        Copy link
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Recent activity</h3>
          {projectsQuery.isLoading ? (
            <div className="mt-4 space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-lg border border-slate-800 bg-slate-900/60" />
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">No project activity yet. Create a project to see updates here.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentActivity.map((project: ProjectSummary) => {
                const badge = getProjectStatusBadge(project.status);
                return (
                  <li
                    key={project.id}
                    className="flex flex-col gap-1 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-slate-200 transition hover:border-brand-500/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-100">{project.title}</span>
                        <span className="text-xs text-slate-500">{project.projectType}</span>
                      </div>
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>ID: {project.id}</span>
                      <span>{new Date(project.updatedAt * 1000).toLocaleString()}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </RequireApiKey>
    </div>
  );
};

export default DashboardPage;

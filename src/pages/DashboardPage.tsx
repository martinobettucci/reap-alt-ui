import React, { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import Button from '../components/common/Button';
import { getProjectStatusBadge, useProjectsQuery, useUploadsQuery } from '../hooks';
import { ProjectSummary } from '../types';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const DashboardPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();

  const projectsQuery = useProjectsQuery({
    page: 1,
    pageSize: 50,
    status: 'all',
    type: 'all',
    search: '',
    refetchIntervalMs: 60_000
  });

  const uploadsQuery = useUploadsQuery({ page: 1, pageSize: 20, statusFilter: 'upload' });

  const projects = projectsQuery.data?.data.projects ?? [];
  const now = Date.now();
  const oneDayMs = 86_400_000;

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

  const handleRefresh = () => {
    projectsQuery.refetch();
    uploadsQuery.refetch();
  };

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
          {approachingLimit && (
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

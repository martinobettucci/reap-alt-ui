import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Button, RequireApiKey } from '../components';
import { useProjectsQuery, getProjectStatusBadge, useNotify } from '../hooks';
import { ProjectStatus, ProjectType } from '../types';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const statusFilters: Array<{ label: string; value: ProjectStatus | 'all' }> = [
  { label: 'All statuses', value: 'all' },
  { label: 'Processing', value: 'processing' },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Cancelled', value: 'cancelled' }
];

const typeFilters: Array<{ label: string; value: ProjectType | 'all' }> = [
  { label: 'All types', value: 'all' },
  { label: 'Clipping', value: 'clipping' },
  { label: 'Captions', value: 'captions' },
  { label: 'Reframe', value: 'reframe' },
  { label: 'Dubbing', value: 'dubbing' }
];

const pageSizeOptions = [10, 20, 50];

const formatDuration = (seconds: number | null) => {
  if (seconds === null || Number.isNaN(seconds)) {
    return '—';
  }
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}m ${Math.round(remainder)}s`;
};

const formatTimestamp = (unixSeconds: number) => {
  if (!unixSeconds) {
    return '—';
  }
  return new Date(unixSeconds * 1000).toLocaleString();
};

const ProjectsPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const navigate = useNavigate();
  const { error: notifyError } = useNotify();
  const lastErrorRef = useRef<unknown>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [status, setStatus] = useState<ProjectStatus | 'all'>('all');
  const [type, setType] = useState<ProjectType | 'all'>('all');
  const [search, setSearch] = useState('');

  const projectsQuery = useProjectsQuery({ page, pageSize, status, type, search: search.trim() });

  const totalPages = projectsQuery.data?.data.totalPages ?? 1;
  const projects = projectsQuery.data?.data.projects ?? [];

  const emptyStateMessage = useMemo(() => {
    if (projectsQuery.isFetching) {
      return 'Loading projects…';
    }

    if (search) {
      return `No projects found matching “${search}”.`;
    }

    if (status !== 'all' || type !== 'all') {
      return 'No projects found for the selected filters.';
    }

    return 'No projects created yet. Kick off a project from the Create section.';
  }, [projectsQuery.isFetching, search, status, type]);

  useEffect(() => {
    if (projectsQuery.isError && projectsQuery.error !== lastErrorRef.current) {
      const message =
        projectsQuery.error instanceof Error
          ? projectsQuery.error.message
          : 'Unable to load projects. Please try again.';
      notifyError('Failed to fetch projects', message);
      lastErrorRef.current = projectsQuery.error;
    }

    if (!projectsQuery.isError) {
      lastErrorRef.current = null;
    }
  }, [projectsQuery.isError, projectsQuery.error, notifyError]);


  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">Projects</h2>
          <p className="mt-1 text-sm text-slate-400">
            Browse automation projects, monitor progress, and drill into detailed outputs.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={openApiModal}>
            Manage API key
          </Button>
          <Button variant="secondary" onClick={() => navigate('/create')}>
            New project
          </Button>
        </div>
      </div>

      <RequireApiKey onRequestKey={openApiModal}>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-300">
                Status
                <select
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value as ProjectStatus | 'all');
                    setPage(1);
                  }}
                >
                  {statusFilters.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                Type
                <select
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                  value={type}
                  onChange={(event) => {
                    setType(event.target.value as ProjectType | 'all');
                    setPage(1);
                  }}
                >
                  {typeFilters.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                Page size
                <select
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setPage(1);
                  }}
                >
                  {pageSizeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by title or ID"
                className="w-64 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              />
              <Button
                variant="ghost"
                onClick={() => projectsQuery.refetch()}
                disabled={projectsQuery.isFetching}
              >
                Refresh
              </Button>
              {projectsQuery.data?.rateLimit && (
                <span className="text-xs text-slate-500">
                  Rate limit: {projectsQuery.data.rateLimit.remaining}/
                  {projectsQuery.data.rateLimit.limit} remaining
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-200">
              <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Billed</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {projectsQuery.isLoading || projectsQuery.isFetching ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <td className="px-4 py-3">
                        <div className="h-4 w-48 rounded bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-20 rounded bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-5 w-24 rounded-full bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-16 rounded bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-24 rounded bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-24 rounded bg-slate-800/80" />
                      </td>
                    </tr>
                  ))
                ) : projectsQuery.isError ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6">
                      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                        {projectsQuery.error instanceof Error
                          ? projectsQuery.error.message
                          : 'Failed to load projects.'}
                      </div>
                    </td>
                  </tr>
                ) : projects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-400">
                      {emptyStateMessage}
                    </td>
                  </tr>
                ) : (
                  projects.map((project) => {
                    const statusBadge = getProjectStatusBadge(project.status);
                    return (
                      <tr
                        key={project.id}
                        className="cursor-pointer transition hover:bg-slate-900/70"
                        onClick={() => navigate(`/projects/${project.id}`)}
                      >
                        <td className="max-w-sm truncate px-4 py-3 font-medium text-slate-100">
                          <div className="flex flex-col">
                            <span>{project.title}</span>
                            <span className="text-xs text-slate-500">{project.id}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm capitalize text-slate-300">
                          {project.projectType}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300">
                          {formatDuration(project.billedDuration)}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-400">
                          {formatTimestamp(project.updatedAt)}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300">
                          <Button
                            variant="ghost"
                            className="px-3"
                            onClick={(event) => {
                              event.stopPropagation();
                              navigate(`/projects/${project.id}`);
                            }}
                          >
                            View details
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm text-slate-300 md:flex-row">
            <div>
              Showing page {page} of {totalPages} • {projectsQuery.data?.data.totalProjects ?? 0} projects total
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || projectsQuery.isFetching}
              >
                Previous
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages || projectsQuery.isFetching}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </RequireApiKey>
    </div>
  );
};

export default ProjectsPage;

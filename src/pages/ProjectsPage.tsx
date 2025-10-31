import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Button, RequireApiKey } from '../components';
import { useProjectsQuery, getProjectStatusBadge, useNotify, useUserProjectsStore } from '../hooks';
import { upsertUserProject } from '../storage/sessionProjectsStore';
import { ProjectStatus, ProjectType, ProjectSummary, ProjectSource } from '../types';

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

const PROJECTS_FILTER_STORAGE_KEY = 'reap-projects-filters';

interface ProjectsFilterState {
  status: ProjectStatus | 'all';
  type: ProjectType | 'all';
  pageSize: number;
  showMineOnly: boolean;
  search: string;
}

const getDefaultProjectsFilters = (): ProjectsFilterState => ({
  status: 'all',
  type: 'all',
  pageSize: pageSizeOptions[0],
  showMineOnly: false,
  search: ''
});

const projectStatusValues = new Set(statusFilters.map((filter) => filter.value));
const projectTypeValues = new Set(typeFilters.map((filter) => filter.value));

const isValidStatus = (value: unknown): value is ProjectStatus | 'all' =>
  typeof value === 'string' && projectStatusValues.has(value as ProjectStatus | 'all');

const isValidType = (value: unknown): value is ProjectType | 'all' =>
  typeof value === 'string' && projectTypeValues.has(value as ProjectType | 'all');

const isValidPageSize = (value: unknown): value is number =>
  typeof value === 'number' && pageSizeOptions.includes(value);

const readProjectsFiltersFromSession = (): ProjectsFilterState => {
  if (typeof window === 'undefined') {
    return getDefaultProjectsFilters();
  }

  try {
    const raw = window.sessionStorage.getItem(PROJECTS_FILTER_STORAGE_KEY);
    if (!raw) {
      return getDefaultProjectsFilters();
    }

    const parsed = JSON.parse(raw) as Partial<ProjectsFilterState> | null;
    if (!parsed || typeof parsed !== 'object') {
      return getDefaultProjectsFilters();
    }

    const defaults = getDefaultProjectsFilters();
    return {
      status: isValidStatus(parsed.status) ? parsed.status : defaults.status,
      type: isValidType(parsed.type) ? parsed.type : defaults.type,
      pageSize: isValidPageSize(parsed.pageSize) ? parsed.pageSize : defaults.pageSize,
      showMineOnly:
        typeof parsed.showMineOnly === 'boolean' ? parsed.showMineOnly : defaults.showMineOnly,
      search: typeof parsed.search === 'string' ? parsed.search : defaults.search
    };
  } catch (error) {
    console.warn('Failed to restore project filters from sessionStorage.', error);
    return getDefaultProjectsFilters();
  }
};

const persistProjectsFilters = (filters: ProjectsFilterState) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.sessionStorage.setItem(PROJECTS_FILTER_STORAGE_KEY, JSON.stringify(filters));
  } catch (error) {
    console.warn('Failed to persist project filters to sessionStorage.', error);
  }
};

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

const formatOrientationLabel = (orientation?: string | null) => {
  if (!orientation) {
    return 'Default orientation';
  }
  return orientation.charAt(0).toUpperCase() + orientation.slice(1);
};

const formatSourceLabel = (source: ProjectSource) => {
  switch (source) {
    case 'youtube':
      return 'YouTube';
    case 'user_upload':
      return 'Upload';
    case 'external':
      return 'External';
    default:
      return source;
  }
};

const formatArray = (values: string[] | null | undefined, limit = 3) => {
  if (!values || values.length === 0) {
    return [];
  }
  return values.slice(0, limit);
};

const formatTranslationLanguages = (values: string[] | null | undefined) => {
  if (!values || values.length === 0) {
    return '—';
  }
  return values.join(', ');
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

const ProjectsPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const navigate = useNavigate();
  const { success: notifySuccess, error: notifyError } = useNotify();
  const lastErrorRef = useRef<unknown>(null);

  const initialFilters = useMemo(() => readProjectsFiltersFromSession(), []);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialFilters.pageSize);
  const [status, setStatus] = useState<ProjectStatus | 'all'>(initialFilters.status);
  const [type, setType] = useState<ProjectType | 'all'>(initialFilters.type);
  const [search, setSearch] = useState(initialFilters.search);
  const [showMineOnly, setShowMineOnly] = useState(initialFilters.showMineOnly);
  const [quickSelectId, setQuickSelectId] = useState('');

  const projectsQuery = useProjectsQuery({ page, pageSize, status, type, search: search.trim() });
  const userProjectsStore = useUserProjectsStore();

  const totalPages = projectsQuery.data?.data.totalPages ?? 1;
  const projects = projectsQuery.projects;

  const handleClaimProject = (event: React.MouseEvent, project: ProjectSummary) => {
    event.stopPropagation();
    void upsertUserProject({
      id: project.id,
      title: project.title ?? project.id,
      projectType: project.projectType,
      createdAt: project.createdAt,
      savedAt: Date.now()
    })
      .then(() => {
        notifySuccess('Project claimed', 'This project is now tracked in your browser.');
        setQuickSelectId(project.id);
      })
      .catch((error) => {
        const message = error instanceof Error ? error.message : 'Unable to claim project.';
        notifyError('Failed to claim project', message);
      });
  };

  const displayedProjects = useMemo(() => {
    if (!showMineOnly) {
      return projects;
    }
    return projects.filter((project) => userProjectsStore.ids.includes(project.id));
  }, [projects, showMineOnly, userProjectsStore.ids]);

  const emptyStateMessage = useMemo(() => {
    if (projectsQuery.isFetching) {
      return 'Loading projects…';
    }

    if (showMineOnly) {
      if (userProjectsStore.isReady && userProjectsStore.ids.length === 0) {
        return 'No projects have been created from this browser yet.';
      }
      if (displayedProjects.length === 0) {
        return 'No projects created from this browser match the current filters.';
      }
    }

    if (search) {
      return `No projects found matching “${search}”.`;
    }

    if (status !== 'all' || type !== 'all') {
      return 'No projects found for the selected filters.';
    }

    return 'No projects created yet. Kick off a project from the Create section.';
  }, [
    projectsQuery.isFetching,
    search,
    status,
    type,
    showMineOnly,
    displayedProjects.length,
    userProjectsStore.isReady,
    userProjectsStore.ids
  ]);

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

  useEffect(() => {
    persistProjectsFilters({ status, type, pageSize, showMineOnly, search });
  }, [status, type, pageSize, showMineOnly, search]);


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
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  className="size-4 rounded border border-slate-600 bg-slate-900 text-brand-500 focus:ring-brand-500"
                  checked={showMineOnly}
                  onChange={(event) => {
                    setShowMineOnly(event.target.checked);
                    setPage(1);
                  }}
                  disabled={!userProjectsStore.isReady}
                />
                Only my projects
              </label>
              {userProjectsStore.projects.length > 0 && (
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  Jump to my project
                  <select
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                    value={quickSelectId}
                    onChange={(event) => {
                      const value = event.target.value;
                      setQuickSelectId(value);
                      if (value) {
                        navigate(`/projects/${value}`);
                      }
                    }}
                  >
                    <option value="">Select project</option>
                    {userProjectsStore.projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title ?? project.id}
                      </option>
                    ))}
                  </select>
                </label>
              )}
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
                  <th className="px-4 py-3 font-medium">Configuration</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Languages</th>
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
                        <div className="h-4 w-36 rounded bg-slate-800/80" />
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
                        <div className="h-4 w-28 rounded bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-24 rounded bg-slate-800/80" />
                      </td>
                    </tr>
                  ))
                ) : projectsQuery.isError ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-6">
                      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                        {projectsQuery.error instanceof Error
                          ? projectsQuery.error.message
                          : 'Failed to load projects.'}
                      </div>
                    </td>
                  </tr>
                ) : projects.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">
                      {emptyStateMessage}
                    </td>
                  </tr>
                ) : displayedProjects.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">
                      {emptyStateMessage}
                    </td>
                  </tr>
                ) : (
                  displayedProjects.map((project) => {
                    const statusBadge = getProjectStatusBadge(project.status);
                    const isMine = userProjectsStore.ids.includes(project.id);
                    const metadata = (project.metadata ?? null) as
                      | {
                          duration?: number;
                          width?: number;
                          height?: number;
                          aspectRatio?: string;
                          size?: number;
                        }
                      | null;
                    const enableEmojis = project.enableEmojies ?? project.enableEmojis ?? false;
                    const clipDurationRanges = Array.isArray(project.clipDurations)
                      ? project.clipDurations
                          .map((value) => formatClipDurationRange(value))
                          .filter((value): value is string => Boolean(value))
                      : [];
                    return (
                      <tr
                        key={project.id}
                        className="cursor-pointer transition hover:bg-slate-900/70"
                        onClick={() => navigate(`/projects/${project.id}`)}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-start gap-3">
                            <div className="h-14 w-20 overflow-hidden rounded-lg border border-slate-800 bg-slate-900/60">
                              {project.thumbnail ? (
                                <img
                                  src={project.thumbnail}
                                  alt=""
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-slate-600">
                                  No image
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col gap-1">
                              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-100">
                                <span>{project.title || 'Untitled project'}</span>
                                <span className="rounded-full border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                                  {formatSourceLabel(project.source)}
                                </span>
                                <span className="rounded-full border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                                  {project.projectType}
                                </span>
                                {project.genre && (
                                  <span className="rounded-full border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                                    {project.genre}
                                  </span>
                                )}
                                {isMine && (
                                  <span className="inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-200">
                                    Mine
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-slate-500">{project.id}</span>
                              {formatArray(project.topics, 3).length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-1">
                                  {formatArray(project.topics, 3).map((topic) => (
                                    <span
                                      key={topic}
                                      className="rounded-full border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-[10px] text-slate-300"
                                    >
                                      {topic}
                                    </span>
                                  ))}
                                  {project.topics && project.topics.length > 3 && (
                                    <span className="text-[10px] text-slate-400">
                                      +{project.topics.length - 3} more
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300">
                          <div className="flex flex-col gap-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-md border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-xs text-slate-200">
                                {formatOrientationLabel(project.exportOrientation)}
                              </span>
                              <span className="rounded-md border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-xs text-slate-200">
                                {project.exportResolution ? `${project.exportResolution}p` : 'Default res'}
                              </span>
                              <span className="rounded-md border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-xs text-slate-200">
                                Reframe {project.reframeClips ? 'on' : 'off'}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                              <span>
                                Captions: {project.enableCaptions ? 'Enabled' : 'Disabled'}
                              </span>
                              {project.captionsPreset && (
                                <span className="rounded-md border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-[11px] text-slate-200">
                                  {project.captionsPreset}
                                </span>
                              )}
                              {enableEmojis && <span>Emojis ✓</span>}
                              {project.enableHighlights && <span>Highlights ✓</span>}
                            </div>
                            {(typeof project.selectedStart === 'number' ||
                              typeof project.selectedEnd === 'number') && (
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                {typeof project.selectedStart === 'number' && (
                                  <span>Start {formatDuration(project.selectedStart)}</span>
                                )}
                                {typeof project.selectedEnd === 'number' && (
                                  <span>End {formatDuration(project.selectedEnd)}</span>
                                )}
                              </div>
                            )}
                            {clipDurationRanges.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                <span className="text-slate-500">Clip ranges:</span>
                                {clipDurationRanges.slice(0, 3).map((range) => (
                                  <span
                                    key={range}
                                    className="rounded-md border border-slate-700 bg-slate-900/70 px-2 py-0.5 text-[11px] text-slate-200"
                                  >
                                    {range}
                                  </span>
                                ))}
                                {clipDurationRanges.length > 3 && (
                                  <span className="text-[11px] text-slate-500">
                                    +{clipDurationRanges.length - 3} more
                                  </span>
                                )}
                              </div>
                            )}
                            {metadata && (
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                {typeof metadata.duration === 'number' && (
                                  <span>Duration {formatDuration(metadata.duration)}</span>
                                )}
                                {typeof metadata.width === 'number' &&
                                  typeof metadata.height === 'number' && (
                                    <span>
                                      {metadata.width}×{metadata.height}
                                    </span>
                                  )}
                                {typeof metadata.aspectRatio === 'string' && (
                                  <span>Aspect {metadata.aspectRatio}</span>
                                )}
                                {typeof metadata.size === 'number' && (
                                  <span>
                                    {(metadata.size / (1024 * 1024)).toFixed(1)} MB
                                  </span>
                                )}
                              </div>
                            )}
                            {project.urls && (
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                {project.urls.videoFile && <span>Processed video ✓</span>}
                                {project.urls.audioFile && <span>Processed audio ✓</span>}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300">
                          <div className="flex flex-col gap-1">
                            <span className="font-medium text-slate-100">
                              {project.language ?? '—'}
                            </span>
                            <span className="text-xs text-slate-400">
                              Transcription: {project.translateTranscription ? 'Translated' : 'Original only'}
                            </span>
                            <span className="text-xs text-slate-400">
                              Target: {project.dubbingLanguage ?? '—'}
                            </span>
                            <span className="text-xs text-slate-400">
                              {project.translationLanguages && project.translationLanguages.length > 0
                                ? `Translations: ${formatTranslationLanguages(project.translationLanguages)}`
                                : 'No translation languages'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300">
                          {formatDuration(project.billedDuration)}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-400">
                          {formatTimestamp(project.updatedAt)}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300">
                          <div className="flex flex-wrap items-center gap-2">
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
                            {!isMine && (
                              <Button
                                variant="ghost"
                                className="px-3"
                                onClick={(event) => handleClaimProject(event, project)}
                              >
                                Claim as mine
                              </Button>
                            )}
                          </div>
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

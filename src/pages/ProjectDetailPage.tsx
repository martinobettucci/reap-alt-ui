import React, { useEffect, useMemo, useRef } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { Button, RequireApiKey } from '../components';
import {
  getProjectStatusBadge,
  useProjectClipsQuery,
  useProjectDetailsQuery,
  useProjectStatusPolling,
  useNotify
} from '../hooks';
import { ProjectClip, ProjectStatus } from '../types';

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

const ProjectDetailPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const navigate = useNavigate();
  const { success, error: notifyError } = useNotify();
  const previousStatusRef = useRef<ProjectStatus | undefined>(undefined);

  const detailsQuery = useProjectDetailsQuery(projectId ?? null);
  const statusQuery = useProjectStatusPolling(projectId ?? null, {
    enabled: Boolean(projectId)
  });

  const project = detailsQuery.data?.data;
  const currentStatus = statusQuery.data?.data.status ?? project?.status;
  const statusBadge = getProjectStatusBadge(currentStatus);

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

  useEffect(() => {
    if (!currentStatus) {
      return;
    }

    const previous = previousStatusRef.current;
    if (previous && previous === currentStatus) {
      return;
    }

    previousStatusRef.current = currentStatus;

    if (currentStatus === 'completed') {
      success('Project completed', 'Outputs are ready to review.');
    } else if (currentStatus === 'failed') {
      notifyError('Project failed', 'Review configuration and try again.');
    }
  }, [currentStatus, success, notifyError]);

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
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-100">Outputs</h2>
                {clipsQuery.isFetching && shouldLoadClips && (
                  <span className="text-xs text-amber-300">Fetching clips…</span>
                )}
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
                      <h3 className="text-base font-semibold text-slate-100">Reframed video</h3>
                      {project.urls?.videoFile ? (
                        <p className="mt-2 text-sm text-slate-300">
                          <a
                            href={String(project.urls.videoFile)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-brand-300 underline"
                          >
                            Download reframed video
                          </a>
                        </p>
                      ) : (
                        <p className="mt-2 text-slate-400">
                          Reframed asset will appear here once available.
                        </p>
                      )}
                    </div>
                  )}

                  {project.projectType === 'dubbing' && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <h3 className="text-base font-semibold text-slate-100">Dubbed audio/video</h3>
                      <ul className="mt-2 space-y-2 text-slate-300">
                        {project.urls && Object.entries(project.urls).length > 0 ? (
                          Object.entries(project.urls).map(([key, value]) =>
                            value ? (
                              <li key={key} className="text-xs">
                                <span className="font-semibold text-slate-200">{key}:</span>{' '}
                                <a
                                  href={value}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="break-all text-brand-300 underline"
                                >
                                  {value}
                                </a>
                              </li>
                            ) : null
                          )
                        ) : (
                          <li className="text-slate-400">
                            Dubbed assets will appear here once processing completes.
                          </li>
                        )}
                      </ul>
                    </div>
                  )}

                  {project.projectType === 'captions' && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                      <h3 className="text-base font-semibold text-slate-100">Caption assets</h3>
                      {project.urls && Object.entries(project.urls).length > 0 ? (
                        <ul className="mt-2 space-y-2 text-slate-300">
                          {Object.entries(project.urls).map(([key, value]) =>
                            value ? (
                              <li key={key} className="text-xs">
                                <span className="font-semibold text-slate-200">{key}:</span>{' '}
                                <a
                                  href={value}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="break-all text-brand-300 underline"
                                >
                                  {value}
                                </a>
                              </li>
                            ) : null
                          )}
                        </ul>
                      ) : (
                        <p className="mt-2 text-slate-400">
                          Caption files are not yet available. They will surface here when the API delivers
                          asset URLs.
                        </p>
                      )}
                    </div>
                  )}

                  {project.projectType !== 'clipping' && (!project.urls || Object.values(project.urls).every((value) => !value)) && (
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

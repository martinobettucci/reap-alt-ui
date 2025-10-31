import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Button, FulfillUploadModal, RequestUploadModal, RequireApiKey } from '../components';
import { useUploadsQuery, useUserUploadsStore, useNotify } from '../hooks';
import { UploadRecord, UploadStatus } from '../types';
import { upsertUserUpload } from '../storage/uploadsStore';

interface LayoutOutletContext {
  openApiModal: () => void;
}

type UploadStatusFilter = UploadStatus | 'all';

const statusOptions: { label: string; value: UploadStatusFilter }[] = [
  { label: 'All statuses', value: 'all' },
  { label: 'Pending upload', value: 'upload' },
  { label: 'Verified', value: 'verified' },
  { label: 'Rejected', value: 'rejected' }
];

const pageSizeOptions = [10, 20, 50];

const UPLOADS_FILTER_STORAGE_KEY = 'reap-uploads-filters';

interface UploadsFilterState {
  statusFilter: UploadStatusFilter;
  pageSize: number;
  showMineOnly: boolean;
}

const getDefaultUploadsFilters = (): UploadsFilterState => ({
  statusFilter: 'all',
  pageSize: pageSizeOptions[0],
  showMineOnly: false
});

const isValidStatusFilter = (value: unknown): value is UploadStatusFilter =>
  value === 'all' || value === 'upload' || value === 'verified' || value === 'rejected';

const isValidPageSize = (value: unknown): value is number =>
  typeof value === 'number' && pageSizeOptions.includes(value);

const readUploadsFiltersFromSession = (): UploadsFilterState => {
  if (typeof window === 'undefined') {
    return getDefaultUploadsFilters();
  }

  try {
    const raw = window.sessionStorage.getItem(UPLOADS_FILTER_STORAGE_KEY);
    if (!raw) {
      return getDefaultUploadsFilters();
    }

    const parsed = JSON.parse(raw) as Partial<UploadsFilterState> | null;
    if (!parsed || typeof parsed !== 'object') {
      return getDefaultUploadsFilters();
    }

    const defaults = getDefaultUploadsFilters();
    return {
      statusFilter: isValidStatusFilter(parsed.statusFilter) ? parsed.statusFilter : defaults.statusFilter,
      pageSize: isValidPageSize(parsed.pageSize) ? parsed.pageSize : defaults.pageSize,
      showMineOnly:
        typeof parsed.showMineOnly === 'boolean' ? parsed.showMineOnly : defaults.showMineOnly
    };
  } catch (error) {
    console.warn('Failed to restore upload filters from sessionStorage.', error);
    return getDefaultUploadsFilters();
  }
};

const persistUploadsFilters = (filters: UploadsFilterState) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.sessionStorage.setItem(UPLOADS_FILTER_STORAGE_KEY, JSON.stringify(filters));
  } catch (error) {
    console.warn('Failed to persist upload filters to sessionStorage.', error);
  }
};

const formatBytes = (bytes: number | null): string => {
  if (bytes === null || Number.isNaN(bytes)) {
    return '—';
  }

  if (bytes === 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const size = bytes / Math.pow(1024, index);
  return `${size.toFixed(1)} ${units[index]}`;
};

const formatTimestamp = (unixSeconds: number) => {
  if (!unixSeconds) {
    return '—';
  }

  return new Date(unixSeconds * 1000).toLocaleString();
};

const statusBadgeClasses: Record<UploadStatus, string> = {
  upload: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
  verified: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
  rejected: 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
};

const UploadsPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const initialFilters = useMemo(() => readUploadsFiltersFromSession(), []);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialFilters.pageSize);
  const [statusFilter, setStatusFilter] = useState<UploadStatusFilter>(initialFilters.statusFilter);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedUpload, setSelectedUpload] = useState<UploadRecord | null>(null);
  const [showMineOnly, setShowMineOnly] = useState(initialFilters.showMineOnly);

  useEffect(() => {
    persistUploadsFilters({ statusFilter, pageSize, showMineOnly });
  }, [statusFilter, pageSize, showMineOnly]);

  const uploadsQuery = useUploadsQuery({ page, pageSize, statusFilter });
  const userUploadsStore = useUserUploadsStore();
  const { success: notifySuccess, error: notifyError } = useNotify();
  const storedUploadsMap = useMemo(
    () => new Map(userUploadsStore.uploads.map((upload) => [upload.id, upload])),
    [userUploadsStore.uploads]
  );

  const handleClaimUpload = (event: React.MouseEvent, upload: UploadRecord) => {
    event.stopPropagation();
    void upsertUserUpload({
      id: upload.id,
      uploadUrl: upload.uploadUrl ?? null,
      fileName: upload.fileName ?? upload.id,
      fileType: upload.fileType ?? null,
      fileSize: upload.fileSize ?? null,
      contentType: upload.contentType ?? null,
      status: upload.status,
      createdAt: upload.createdAt ?? null,
      updatedAt: upload.updatedAt ?? null,
      savedAt: Date.now()
    })
      .then(() => {
        notifySuccess('Upload claimed', 'This upload is now tracked in your browser.');
      })
      .catch((error) => {
        const message = error instanceof Error ? error.message : 'Unable to claim upload.';
        notifyError('Failed to claim upload', message);
      });
  };

  const totalPages = uploadsQuery.totalPages > 0 ? uploadsQuery.totalPages : 1;

  const displayedUploads = useMemo(() => {
    if (!showMineOnly) {
      return uploadsQuery.uploads;
    }
    return uploadsQuery.uploads.filter((upload) => userUploadsStore.ids.includes(upload.id));
  }, [uploadsQuery.uploads, showMineOnly, userUploadsStore.ids]);

  const emptyStateDescription = useMemo(() => {
    if (uploadsQuery.isFetching) {
      return 'Fetching uploads from REAP Automation…';
    }

    if (showMineOnly) {
      if (userUploadsStore.isReady && userUploadsStore.ids.length === 0) {
        return 'No uploads have been generated from this browser yet.';
      }
      if (displayedUploads.length === 0) {
        return 'No uploads created from this browser match the current filters.';
      }
    }

    if (statusFilter !== 'all') {
      return `No uploads with “${statusOptions.find((option) => option.value === statusFilter)?.label ?? statusFilter}” status found on this page.`;
    }

    return 'No uploads found yet. Generate an upload URL to get started.';
  }, [
    uploadsQuery.isFetching,
    statusFilter,
    showMineOnly,
    userUploadsStore.isReady,
    userUploadsStore.ids,
    displayedUploads.length
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">Uploads</h2>
          <p className="mt-1 text-sm text-slate-400">
            Manage source assets, track verification status, and generate new upload URLs.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => setModalOpen(true)}>
            Request upload URL
          </Button>
          <Button variant="ghost" onClick={openApiModal}>
            Manage API key
          </Button>
        </div>
      </div>

      <RequireApiKey onRequestKey={openApiModal}>
        <div className="grid gap-4 md:grid-cols-3">
          {(['upload', 'verified', 'rejected'] as UploadStatus[]).map((status) => (
            <div
              key={status}
              className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3"
            >
              <p className="text-xs uppercase tracking-wide text-slate-500">{status}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">
                {uploadsQuery.statusCounts[status] ?? 0}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              Status
              <select
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value as UploadStatusFilter);
                    setPage(1);
                  }}
                >
                  {statusOptions.map((option) => (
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
                  disabled={!userUploadsStore.isReady}
                />
                Only my uploads
              </label>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              {uploadsQuery.rateLimit && (
                <span>
                  Rate limit: {uploadsQuery.rateLimit.remaining}/{uploadsQuery.rateLimit.limit} remaining
                </span>
              )}
              <button
                type="button"
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 transition hover:bg-slate-800"
                onClick={() => uploadsQuery.refetch()}
                disabled={uploadsQuery.isFetching}
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-200">
              <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Filename</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Size</th>
                  <th className="px-4 py-3 font-medium">Content type</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {uploadsQuery.isLoading || uploadsQuery.isFetching ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <td className="px-4 py-3">
                        <div className="h-4 w-40 rounded bg-slate-800/80" />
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
                        <div className="h-4 w-28 rounded bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-28 rounded bg-slate-800/80" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="h-4 w-24 rounded bg-slate-800/80" />
                      </td>
                    </tr>
                  ))
                ) : uploadsQuery.isError ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-6">
                      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                        {uploadsQuery.error instanceof Error
                          ? uploadsQuery.error.message
                          : 'Failed to load uploads.'}
                      </div>
                    </td>
                  </tr>
                ) : uploadsQuery.uploads.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-400">
                      {emptyStateDescription}
                    </td>
                  </tr>
                ) : displayedUploads.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-400">
                      {emptyStateDescription}
                    </td>
                  </tr>
                ) : (
                  displayedUploads.map((upload) => {
                    const storedUpload = storedUploadsMap.get(upload.id);
                    const isMine = Boolean(storedUpload);
                    const hasStoredUploadUrl = Boolean(storedUpload?.uploadUrl);
                    return (
                    <tr key={upload.id} className="transition hover:bg-slate-900/70">
                      <td className="max-w-sm truncate px-4 py-3 font-medium text-slate-100">
                        {upload.fileName}
                        {isMine && (
                          <span className="ml-2 inline-flex items-center rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-200">
                            Mine
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm capitalize text-slate-300">
                        {upload.fileType ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${statusBadgeClasses[upload.status]}`}>
                          {upload.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">
                        {formatBytes(upload.fileSize)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">
                        {upload.contentType ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-400">
                        {formatTimestamp(upload.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-400">
                        {formatTimestamp(upload.updatedAt)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-300">
                        <div className="flex flex-wrap items-center gap-2">
                          {upload.status === 'upload' ? (
                            hasStoredUploadUrl ? (
                              <Button variant="secondary" onClick={() => setSelectedUpload(upload)}>
                                Upload file
                              </Button>
                            ) : (
                              <Button variant="ghost" disabled>
                                Upload URL unavailable
                              </Button>
                            )
                          ) : (
                            <Button variant="ghost" disabled>
                              Completed
                            </Button>
                          )}
                          {!isMine && (
                            <Button
                              variant="ghost"
                              onClick={(event) => handleClaimUpload(event, upload)}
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
              Showing page {page} of {totalPages} • {uploadsQuery.totalUploads} uploads total
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || uploadsQuery.isFetching}
              >
                Previous
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages || uploadsQuery.isFetching}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </RequireApiKey>

      <RequestUploadModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
      <FulfillUploadModal upload={selectedUpload} onClose={() => setSelectedUpload(null)} />
    </div>
  );
};

export default UploadsPage;

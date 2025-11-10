import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import Button from '../components/common/Button';
import { ApiError } from '../api';
import { useAuth } from '../providers/AuthProvider';
import {
  useNotify,
  usePresetFavorites,
  usePresetsQuery,
  filterPresets,
  useUserPreferences
} from '../hooks';
import { PresetSummary } from '../types';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const PresetsPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();
  const navigate = useNavigate();
  const { error: notifyError, info, success } = useNotify();
  const { favorites, isFavorite, toggleFavorite } = usePresetFavorites();
  const { preferences } = useUserPreferences();
  const { apiKey, clearApiKey } = useAuth();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [search, setSearch] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const presetsQuery = usePresetsQuery({ page, pageSize, search });
  const totalPages = presetsQuery.data?.data.totalPages ?? 1;
  const rawPresets = presetsQuery.data?.data.presets ?? [];
  const systemPresetCount = useMemo(
    () => rawPresets.filter((preset) => preset.source === 'system').length,
    [rawPresets]
  );
  const userPresetCount = rawPresets.length - systemPresetCount;
  const apiKeySnippet = apiKey ? `REAP_API_KEY=${apiKey}` : 'REAP_API_KEY=<your-key-here>';

  const displayedPresets = useMemo<PresetSummary[]>(
    () => filterPresets(rawPresets, favoritesOnly, isFavorite, search),
    [rawPresets, favoritesOnly, isFavorite, search]
  );

  useEffect(() => {
    if (presetsQuery.isError) {
      const error = presetsQuery.error;
      let title = 'Preset fetch failed';
      let message = 'Unable to load presets. Please try again.';

      if (error instanceof ApiError) {
        switch (error.status) {
          case 401:
            title = 'Authentication required';
            message = 'Your API key was rejected. Update the key and retry.';
            break;
          case 429:
            title = 'Rate limit reached';
            message = 'Too many preset requests. Wait for the reset window before trying again.';
            break;
          case 500:
            title = 'REAP service issue';
            message = 'The presets endpoint returned an error. Retry shortly.';
            break;
          default:
            message = error.message || message;
        }
      } else if (error instanceof Error) {
        message = error.message;
      }

      notifyError(title, message);
    }
  }, [presetsQuery.isError, presetsQuery.error, notifyError]);

  useEffect(() => {
    if (presetsQuery.isFetching) {
      info('Refreshing preset catalog…');
    }
  }, [presetsQuery.isFetching, info]);

  const maskApiKey = (key: string | null) => {
    if (!key) {
      return 'Not connected';
    }
    if (key.length <= 8) {
      return key.replace(/.(?=.{0,4}$)/g, '•');
    }
    return `${key.slice(0, 4)}••••${key.slice(-4)}`;
  };

  const handleCopyApiKey = async () => {
    if (!apiKey) {
      info('No API key set', 'Add your key to copy it.');
      return;
    }
    try {
      await navigator.clipboard.writeText(apiKey);
      success('API key copied', 'Paste it into your integration or environment variable.');
    } catch (clipboardError) {
      console.error('Failed to copy API key', clipboardError);
      notifyError('Copy failed', 'Unable to copy the API key. Copy it manually from the modal.');
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(apiKeySnippet);
      success('Snippet copied', 'Add it to your .env or CI secrets.');
    } catch (clipboardError) {
      console.error('Failed to copy API snippet', clipboardError);
      notifyError('Copy failed', 'Unable to copy the snippet. Copy it manually.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">Presets &amp; Settings</h2>
          <p className="mt-1 text-sm text-slate-400">
            Review caption presets and manage environment defaults for your workspace.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={() => presetsQuery.refetch()} disabled={presetsQuery.isFetching}>
            Refresh presets
          </Button>
          <Button variant="ghost" onClick={openApiModal}>
            Manage API key
          </Button>
        </div>
      </div>
      <RequireApiKey onRequestKey={openApiModal}>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">API key</p>
                <p className="mt-1 text-base font-semibold text-slate-100">{maskApiKey(apiKey)}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" className="px-3 text-xs" onClick={handleCopyApiKey}>
                  Copy key
                </Button>
                <Button variant="ghost" className="px-3 text-xs" onClick={openApiModal}>
                  Manage
                </Button>
              </div>
            </div>
            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-slate-200">.env example</p>
                <Button variant="ghost" className="px-2 text-[11px]" onClick={handleCopySnippet}>
                  Copy snippet
                </Button>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950/80 p-2 text-[11px] text-slate-200">
                <code>{apiKeySnippet}</code>
              </pre>
              {apiKey && (
                <button
                  type="button"
                  className="mt-3 text-[11px] text-amber-300 underline"
                  onClick={() => {
                    clearApiKey();
                    info('API key cleared', 'Protected routes will prompt for a fresh key.');
                  }}
                >
                  Remove key from this device
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Preferred defaults</p>
            <h3 className="mt-1 text-base font-semibold text-slate-100">Creation presets</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <span className="font-semibold text-slate-100">Clip language:</span>{' '}
                {preferences.preferredClipLanguage || 'en'}
              </li>
              <li>
                <span className="font-semibold text-slate-100">Clip translation:</span>{' '}
                {preferences.preferredClipTranslationLanguage || 'en'}
              </li>
              <li>
                <span className="font-semibold text-slate-100">Dubbing source language:</span>{' '}
                {preferences.preferredDubbingSourceLanguage || 'en-US'}
              </li>
              <li>
                <span className="font-semibold text-slate-100">Dubbing target language:</span>{' '}
                {preferences.preferredDubbingTargetLanguage || 'es-ES'}
              </li>
              <li>
                <span className="font-semibold text-slate-100">Caption preset:</span>{' '}
                {preferences.preferredCaptionPreset ?? 'None'}
              </li>
              <li>
                <span className="font-semibold text-slate-100">Export:</span>{' '}
                {preferences.preferredExportResolution}p · {preferences.preferredExportOrientation}
              </li>
              <li>
                <span className="font-semibold text-slate-100">Caption extras:</span>{' '}
                {preferences.preferredEmojisEnabled || preferences.preferredHighlightsEnabled
                  ? [
                      preferences.preferredEmojisEnabled ? 'Emojis' : null,
                      preferences.preferredHighlightsEnabled ? 'Highlights' : null
                    ]
                      .filter(Boolean)
                      .join(', ')
                  : 'Disabled'}
              </li>
            </ul>
            <Button
              variant="ghost"
              className="mt-3 px-3 text-xs"
              onClick={() => navigate('/create?tab=settings')}
            >
              Open Create &gt; Settings
            </Button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Preset catalog</p>
            <h3 className="mt-1 text-base font-semibold text-slate-100">{rawPresets.length} presets loaded</h3>
            <dl className="mt-3 space-y-2 text-sm text-slate-300">
              <div className="flex items-center justify-between">
                <dt>System presets</dt>
                <dd className="font-semibold text-slate-100">{systemPresetCount}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>Workspace presets</dt>
                <dd className="font-semibold text-slate-100">{userPresetCount}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>Favorites</dt>
                <dd className="font-semibold text-slate-100">{favorites.length}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-slate-500">
              Use favorites to surface go-to styles during clip creation. System presets remain read-only.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-3">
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
                  {[12, 24, 48].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-brand-500 focus:ring-brand-500"
                  checked={favoritesOnly}
                  onChange={(event) => setFavoritesOnly(event.target.checked)}
                />
                Favorites only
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
                placeholder="Search presets..."
                className="w-64 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
              />
              {presetsQuery.data?.rateLimit && (
                <span className="text-xs text-slate-500">
                  Rate limit: {presetsQuery.data.rateLimit.remaining}/
                  {presetsQuery.data.rateLimit.limit} remaining
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {presetsQuery.isLoading || presetsQuery.isFetching ? (
              Array.from({ length: pageSize }).map((_, index) => (
                <div key={index} className="h-36 animate-pulse rounded-xl border border-slate-800 bg-slate-900/50" />
              ))
            ) : presetsQuery.isError ? (
              <div className="md:col-span-2 xl:col-span-3">
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                  {presetsQuery.error instanceof Error
                    ? presetsQuery.error.message
                    : 'Unable to load presets.'}
                </div>
              </div>
            ) : displayedPresets.length === 0 ? (
              <div className="md:col-span-2 xl:col-span-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-400">
                  {favoritesOnly
                    ? 'No favorites found. Mark presets as favorites to see them here.'
                    : search
                    ? `No presets match “${search}”. Try a different search term.`
                    : 'No presets found yet. Sync your REAP account to load available presets.'}
                </div>
              </div>
            ) : (
              displayedPresets.map((preset) => (
                <article
                  key={preset.id}
                  className="flex h-full flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/50 p-4 shadow-sm transition hover:border-brand-500/50 hover:bg-slate-900/70"
                >
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">Preset</p>
                    <h3 className="mt-1 text-base font-semibold text-slate-100">{preset.name}</h3>
                    <p className="mt-2 text-xs text-slate-500">{preset.id}</p>
                    <p className="mt-2 text-sm text-slate-300">
                      Source: {preset.source ? preset.source : '—'}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <Button
                      variant="ghost"
                      className="px-3 text-xs"
                      onClick={() => toggleFavorite(preset.id)}
                    >
                      {isFavorite(preset.id) ? '★ Favorited' : '☆ Favorite'}
                    </Button>
                    <Button
                      variant="secondary"
                      className="px-3 text-xs"
                      onClick={() =>
                        info('Preset copied', `Use preset "${preset.id}" when creating automation jobs.`)
                      }
                    >
                      Copy ID
                    </Button>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm text-slate-300 md:flex-row">
            <div>
              Showing page {page} of {totalPages} • {presetsQuery.data?.data.totalPresets ?? 0} presets total •{' '}
              {favorites.length} favorite{favorites.length === 1 ? '' : 's'}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || presetsQuery.isFetching}
              >
                Previous
              </Button>
              <Button
                variant="ghost"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages || presetsQuery.isFetching}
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

export default PresetsPage;

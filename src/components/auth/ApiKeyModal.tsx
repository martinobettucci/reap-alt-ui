import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../providers/AuthProvider';
import Button from '../common/Button';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const { apiKey, isRemembered, setApiKey, clearApiKey } = useAuth();
  const [value, setValue] = useState(apiKey ?? '');
  const [remember, setRemember] = useState(isRemembered);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValue(apiKey ?? '');
      setRemember(isRemembered);
      setError(null);
    }
  }, [isOpen, apiKey, isRemembered]);

  const hasExistingKey = useMemo(() => Boolean(apiKey), [apiKey]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!value.trim()) {
      setError('Enter a valid API key to continue.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // TODO: Replace with real validation call when API connectivity is available.
      await new Promise((resolve) => setTimeout(resolve, 250));
      setApiKey(value.trim(), { remember });
      onClose();
    } catch (err) {
      console.error(err);
      setError('Unable to verify the API key. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">
              {hasExistingKey ? 'Update API key' : 'Connect your API key'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Paste your REAP Automation API key. You can create one from the Reap dashboard under
              Profile &gt; Settings &gt; API Keys.
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <svg
              className="h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-300">
            API key
            <input
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/60"
              placeholder="sk_live_xxx..."
              autoFocus
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-brand-500 focus:ring-brand-500"
            />
            Remember this device
          </label>
          {error && <p className="text-sm text-rose-400">{error}</p>}
          <div className="flex items-center justify-between">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving…' : 'Save key'}
            </Button>
            {hasExistingKey && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  clearApiKey();
                  onClose();
                }}
              >
                Remove key
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApiKeyModal;

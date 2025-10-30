import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastOptions {
  message: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastRecord extends Required<Pick<ToastOptions, 'message'>> {
  id: string;
  description?: string;
  variant: ToastVariant;
  expiresAt: number;
}

interface NotificationContextValue {
  notify: (options: ToastOptions) => string;
  success: (message: string, description?: string) => string;
  error: (message: string, description?: string) => string;
  info: (message: string, description?: string) => string;
  dismiss: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

let toastCounter = 0;
const DEFAULT_DURATION = 4000;

const ToastViewport: React.FC<{
  toasts: ToastRecord[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-3 px-4 md:items-end">
      {toasts.map((toast) => {
        const variantClasses: Record<ToastVariant, string> = {
          success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100',
          error: 'border-rose-500/40 bg-rose-500/10 text-rose-100',
          info: 'border-slate-500/40 bg-slate-800/90 text-slate-100'
        };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto w-full max-w-sm rounded-xl border px-4 py-3 shadow-lg backdrop-blur-md ${variantClasses[toast.variant]}`}
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{toast.message}</p>
                {toast.description && <p className="mt-1 text-sm text-slate-200">{toast.description}</p>}
              </div>
              <button
                type="button"
                className="rounded-md p-1 text-sm text-slate-300 transition hover:bg-slate-800/60 hover:text-white"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          </div>
        );
      })}
    </div>,
    document.body
  );
};

export const NotificationProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const timeoutRefs = useRef<Record<string, number>>({});

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
    const timeout = timeoutRefs.current[id];
    if (timeout) {
      window.clearTimeout(timeout);
      delete timeoutRefs.current[id];
    }
  }, []);

  const enqueue = useCallback(
    (options: ToastOptions) => {
      const id = `toast-${Date.now()}-${toastCounter++}`;
      const variant: ToastVariant = options.variant ?? 'info';
      const duration = options.duration ?? DEFAULT_DURATION;
      const expiresAt = Date.now() + duration;

      setToasts((prev) => [
        ...prev,
        {
          id,
          message: options.message,
          description: options.description,
          variant,
          expiresAt
        }
      ]);

      timeoutRefs.current[id] = window.setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const contextValue = useMemo<NotificationContextValue>(
    () => ({
      notify: enqueue,
      success: (message, description) => enqueue({ message, description, variant: 'success' }),
      error: (message, description) => enqueue({ message, description, variant: 'error' }),
      info: (message, description) => enqueue({ message, description, variant: 'info' }),
      dismiss
    }),
    [dismiss, enqueue]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};

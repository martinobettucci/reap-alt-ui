import React from 'react';
import { useAuth } from '../../providers/AuthProvider';
import Button from '../common/Button';

interface TopBarProps {
  onMenuClick: () => void;
  onManageApiKey: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onMenuClick, onManageApiKey }) => {
  const { apiKey } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800/60 bg-slate-950/90 px-4 py-3 backdrop-blur md:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-950 md:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <span className="sr-only">Menu</span>
          <svg
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-slate-100 md:text-xl">REAP Automation Console</h1>
      </div>
      <div className="flex items-center gap-3">
        <span
          className="inline-flex items-center rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs font-medium text-slate-300"
          aria-live="polite"
        >
          <span
            className={`mr-2 inline-flex h-2.5 w-2.5 rounded-full ${
              apiKey ? 'bg-emerald-400' : 'bg-slate-500'
            }`}
          />
          {apiKey ? 'API connected' : 'No API key'}
        </span>
        <Button variant="primary" onClick={onManageApiKey}>
          {apiKey ? 'Manage API key' : 'Set API key'}
        </Button>
      </div>
    </header>
  );
};

export default TopBar;

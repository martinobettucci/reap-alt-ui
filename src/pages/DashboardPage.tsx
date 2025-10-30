import React from 'react';
import { useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const DashboardPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-100">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-400">
          Monitor project activity, track automation jobs, and jump into common actions.
        </p>
      </div>
      <RequireApiKey onRequestKey={openApiModal}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {['Active projects', 'Completed today', 'Failed jobs', 'Pending uploads'].map((label) => (
            <div
              key={label}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm"
            >
              <p className="text-sm text-slate-400">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">—</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h3 className="text-lg font-semibold text-slate-100">Recent activity</h3>
          <p className="mt-2 text-sm text-slate-400">
            Hook this feed up to the REAP Automation API once the project listing endpoint is
            integrated.
          </p>
        </div>
      </RequireApiKey>
    </div>
  );
};

export default DashboardPage;

import React from 'react';
import { useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import EmptyState from '../components/common/EmptyState';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const ProjectsPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">Projects</h2>
          <p className="mt-1 text-sm text-slate-400">
            Browse, filter, and monitor automation jobs across clips, reframes, and dubbing.
          </p>
        </div>
      </div>
      <RequireApiKey onRequestKey={openApiModal}>
        <EmptyState
          title="Projects table pending integration"
          description="Hook this view up to the get-all-projects endpoint with filters and status badges."
        />
      </RequireApiKey>
    </div>
  );
};

export default ProjectsPage;

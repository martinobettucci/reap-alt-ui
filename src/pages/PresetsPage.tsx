import React from 'react';
import { useOutletContext } from 'react-router-dom';
import RequireApiKey from '../components/auth/RequireApiKey';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

interface LayoutOutletContext {
  openApiModal: () => void;
}

const PresetsPage: React.FC = () => {
  const { openApiModal } = useOutletContext<LayoutOutletContext>();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h2 className="text-2xl font-semibold text-slate-100">Presets &amp; Settings</h2>
          <p className="mt-1 text-sm text-slate-400">
            Review caption presets and manage environment defaults for your workspace.
          </p>
        </div>
        <Button variant="secondary" onClick={openApiModal}>
          Sync presets
        </Button>
      </div>
      <RequireApiKey onRequestKey={openApiModal}>
        <EmptyState
          title="Preset catalog not yet connected"
          description="Connect the get-all-presets endpoint to surface caption styles and favorites."
        />
      </RequireApiKey>
    </div>
  );
};

export default PresetsPage;

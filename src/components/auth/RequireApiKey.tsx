import React from 'react';
import { useAuth } from '../../providers/AuthProvider';
import EmptyState from '../common/EmptyState';

interface RequireApiKeyProps {
  onRequestKey: () => void;
  children: React.ReactNode;
}

const RequireApiKey: React.FC<RequireApiKeyProps> = ({ onRequestKey, children }) => {
  const { apiKey } = useAuth();

  if (!apiKey) {
    return (
      <EmptyState
        title="Connect your REAP API key"
        description="Add your API key to start managing uploads, projects, and automation workflows."
        actionLabel="Set API key"
        onAction={onRequestKey}
      />
    );
  }

  return <>{children}</>;
};

export default RequireApiKey;

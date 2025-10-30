import { useMemo } from 'react';
import { createApiClient } from '../api';
import { useAuth } from '../providers/AuthProvider';

export const useApiClient = () => {
  const { apiKey } = useAuth();

  const client = useMemo(() => createApiClient(apiKey), [apiKey]);

  return {
    client,
    apiKey
  };
};

export type UseApiClientResult = ReturnType<typeof useApiClient>;

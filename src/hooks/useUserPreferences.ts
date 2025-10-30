import { useCallback, useSyncExternalStore } from 'react';
import {
  UserPreferences,
  getDefaultUserPreferences,
  getUserPreferencesSnapshot,
  mergeUserPreferences,
  resetUserPreferences,
  subscribeToUserPreferencesChange
} from '../storage/preferencesStore';

const getSnapshot = (): UserPreferences => getUserPreferencesSnapshot();

export const useUserPreferences = () => {
  const preferences = useSyncExternalStore(
    subscribeToUserPreferencesChange,
    getSnapshot,
    getSnapshot
  );

  const updatePreferences = useCallback(
    (updates: Partial<Omit<UserPreferences, 'updatedAt'>>) => {
      mergeUserPreferences(updates);
    },
    []
  );

  const resetPreferences = useCallback(() => {
    resetUserPreferences();
  }, []);

  return {
    preferences,
    updatePreferences,
    resetPreferences,
    defaultPreferences: getDefaultUserPreferences()
  };
};


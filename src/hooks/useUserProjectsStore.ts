import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StoredUserProject,
  getAllUserProjects,
  subscribeToUserProjectsChange
} from '../storage/sessionProjectsStore';

export const useUserProjectsStore = () => {
  const [projects, setProjects] = useState<StoredUserProject[]>([]);
  const [isReady, setIsReady] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const stored = await getAllUserProjects();
      setProjects(stored);
    } catch (error) {
      console.warn('Failed to load user projects from IndexedDB.', error);
      setProjects([]);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    const unsubscribe = subscribeToUserProjectsChange(() => {
      void loadProjects();
    });

    return unsubscribe;
  }, [loadProjects]);

  const ids = useMemo(() => projects.map((project) => project.id), [projects]);

  return {
    projects,
    ids,
    isReady,
    refresh: loadProjects
  };
};

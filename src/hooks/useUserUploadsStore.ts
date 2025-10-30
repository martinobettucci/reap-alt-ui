import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  StoredUserUpload,
  getAllUserUploads,
  subscribeToUserUploadsChange
} from '../storage/uploadsStore';

export const useUserUploadsStore = () => {
  const [uploads, setUploads] = useState<StoredUserUpload[]>([]);
  const [isReady, setIsReady] = useState(false);

  const loadUploads = useCallback(async () => {
    try {
      const stored = await getAllUserUploads();
      setUploads(stored);
    } catch (error) {
      console.warn('Failed to load user uploads from IndexedDB.', error);
      setUploads([]);
    } finally {
      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    void loadUploads();
  }, [loadUploads]);

  useEffect(() => {
    const unsubscribe = subscribeToUserUploadsChange(() => {
      void loadUploads();
    });

    return unsubscribe;
  }, [loadUploads]);

  const ids = useMemo(() => uploads.map((upload) => upload.id), [uploads]);

  return {
    uploads,
    ids,
    isReady,
    refresh: loadUploads
  };
};

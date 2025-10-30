import { useEffect, useMemo } from 'react';
import { UploadRecord } from '../types';
import { useUserUploadsStore } from './useUserUploadsStore';
import { upsertUserUpload } from '../storage/uploadsStore';

const toUploadRecordFromStored = (stored: {
  id: string;
  uploadUrl: string | null;
  fileName: string | null;
  fileType: string | null;
  fileSize: number | null;
  contentType: string | null;
  status: string | null;
  createdAt: number | null;
  updatedAt: number | null;
  savedAt: number;
}): UploadRecord => {
  return {
    id: stored.id,
    fileName: stored.fileName ?? stored.id,
    fileType: stored.fileType ?? 'video',
    fileSize: stored.fileSize ?? null,
    contentType: stored.contentType ?? null,
    uploadUrl: stored.uploadUrl ?? null,
    status: (stored.status ?? 'upload') as UploadRecord['status'],
    createdAt: stored.createdAt ?? Math.floor(stored.savedAt / 1000),
    updatedAt: stored.updatedAt ?? Math.floor(stored.savedAt / 1000)
  };
};

interface UseVerifiedUploadsOptionsResult {
  uploads: UploadRecord[];
  verifiedUploads: UploadRecord[];
  myUploadIds: Set<string>;
}

export const useVerifiedUploadsOptions = (
  uploads: UploadRecord[] | undefined
): UseVerifiedUploadsOptionsResult => {
  const userUploadsStore = useUserUploadsStore();

  const storedUploadsMap = useMemo(() => {
    return new Map(userUploadsStore.uploads.map((upload) => [upload.id, upload]));
  }, [userUploadsStore.uploads]);

  const myUploadIds = useMemo(() => new Set(userUploadsStore.ids), [userUploadsStore.ids]);

  useEffect(() => {
    if (!uploads) {
      return;
    }

    uploads.forEach((upload) => {
      if (!myUploadIds.has(upload.id)) {
        return;
      }

      const stored = storedUploadsMap.get(upload.id);
      const shouldUpdate =
        !stored ||
        stored.status !== upload.status ||
        stored.fileName !== upload.fileName ||
        stored.fileType !== upload.fileType ||
        stored.fileSize !== upload.fileSize ||
        stored.contentType !== upload.contentType ||
        stored.uploadUrl !== (upload.uploadUrl ?? null) ||
        stored.updatedAt !== upload.updatedAt ||
        stored.createdAt !== upload.createdAt;

      if (shouldUpdate) {
        void upsertUserUpload({
          id: upload.id,
          uploadUrl: upload.uploadUrl ?? null,
          fileName: upload.fileName ?? upload.id,
          fileType: upload.fileType ?? null,
          fileSize: upload.fileSize ?? null,
          contentType: upload.contentType ?? null,
          status: upload.status ?? null,
          createdAt: upload.createdAt ?? null,
          updatedAt: upload.updatedAt ?? null,
          savedAt: stored?.savedAt ?? Date.now()
        }).catch((storeError) => {
          console.warn('Failed to persist upload metadata locally.', storeError);
        });
      }
    });
  }, [uploads, myUploadIds, storedUploadsMap]);

  const combinedUploads = useMemo(() => {
    const remoteUploads = uploads ?? [];
    const remoteById = new Map(remoteUploads.map((upload) => [upload.id, upload]));

    const extraUploads = userUploadsStore.uploads
      .filter((stored) => !remoteById.has(stored.id))
      .map((stored) => toUploadRecordFromStored(stored));

    const merged = [...remoteUploads, ...extraUploads];

    return merged;
  }, [uploads, userUploadsStore.uploads, myUploadIds]);

  const myUploads = useMemo(() => {
    const mine = combinedUploads.filter((upload) => myUploadIds.has(upload.id));
    return mine.sort((a, b) => a.fileName.localeCompare(b.fileName));
  }, [combinedUploads, myUploadIds]);

  const verifiedUploads = useMemo(
    () => myUploads,
    [myUploads]
  );

  return {
    uploads: myUploads,
    verifiedUploads,
    myUploadIds
  };
};

import { UploadStatus } from '../types';

export interface StoredUserUpload {
  id: string;
  uploadUrl: string | null;
  fileName: string | null;
  fileType: string | null;
  fileSize: number | null;
  contentType: string | null;
  status: UploadStatus | null;
  createdAt: number | null;
  updatedAt: number | null;
  savedAt: number;
}

const DB_NAME = 'reap-user-uploads';
const STORE_NAME = 'userUploads';
const DB_VERSION = 1;
const CHANGE_EVENT = 'reap-user-uploads-change';

const isBrowserSupported = () =>
  typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';

const openDatabase = (): Promise<IDBDatabase> => {
  if (!isBrowserSupported()) {
    return Promise.reject(new Error('IndexedDB is not available in this environment.'));
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(request.error ?? new Error('Failed to open IndexedDB.'));
    };

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };
  });
};

const notifyChange = () => {
  if (!isBrowserSupported()) {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const upsertUserUpload = async (upload: StoredUserUpload) => {
  if (!isBrowserSupported()) {
    return;
  }

  let db: IDBDatabase;
  try {
    db = await openDatabase();
  } catch (error) {
    console.warn('Unable to access IndexedDB; skipping upload persistence.', error);
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put(upload);

    transaction.oncomplete = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(transaction.error ?? new Error('Failed to store upload in IndexedDB.'));
    };
  });

  notifyChange();
};

export const getAllUserUploads = async (): Promise<StoredUserUpload[]> => {
  if (!isBrowserSupported()) {
    return [];
  }

  let db: IDBDatabase;
  try {
    db = await openDatabase();
  } catch (error) {
    console.warn('Unable to access IndexedDB; returning empty uploads list.', error);
    return [];
  }

  return new Promise<StoredUserUpload[]>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const rawResult = (request.result ?? []) as Partial<StoredUserUpload>[];
      const normalized: StoredUserUpload[] = rawResult
        .filter((upload) => Boolean(upload.id))
        .map((upload) => ({
          id: upload.id!,
          uploadUrl: upload.uploadUrl ?? null,
          fileName: upload.fileName ?? null,
          fileType: upload.fileType ?? null,
          fileSize: upload.fileSize ?? null,
          contentType: upload.contentType ?? null,
          status: (upload.status ?? null) as UploadStatus | null,
          createdAt: upload.createdAt ?? null,
          updatedAt: upload.updatedAt ?? null,
          savedAt: upload.savedAt ?? Date.now()
        }));
      resolve(normalized);
    };

    request.onerror = () => {
      reject(request.error ?? new Error('Failed to read uploads from IndexedDB.'));
    };
  });
};

export const subscribeToUserUploadsChange = (callback: () => void) => {
  if (!isBrowserSupported()) {
    return () => undefined;
  }

  const listener = () => {
    callback();
  };
  window.addEventListener(CHANGE_EVENT, listener);

  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
  };
};

export interface StoredUserProject {
  id: string;
  title: string | null;
  projectType: string | null;
  createdAt: number;
  savedAt: number;
}

const DB_NAME = 'reap-session-projects';
const STORE_NAME = 'projects';
const DB_VERSION = 1;
const CHANGE_EVENT = 'reap-session-projects-change';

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

export const upsertUserProject = async (project: StoredUserProject) => {
  if (!isBrowserSupported()) {
    return;
  }

  let db: IDBDatabase;
  try {
    db = await openDatabase();
  } catch (error) {
    console.warn('Unable to access IndexedDB; skipping project persistence.', error);
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put(project);

    transaction.oncomplete = () => {
      resolve();
    };

    transaction.onerror = () => {
      reject(transaction.error ?? new Error('Failed to store project in IndexedDB.'));
    };
  });

  notifyChange();
};

export const getAllUserProjects = async (): Promise<StoredUserProject[]> => {
  if (!isBrowserSupported()) {
    return [];
  }

  let db: IDBDatabase;
  try {
    db = await openDatabase();
  } catch (error) {
    console.warn('Unable to access IndexedDB; returning empty project list.', error);
    return [];
  }

  return new Promise<StoredUserProject[]>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result ?? []);
    };

    request.onerror = () => {
      reject(request.error ?? new Error('Failed to read projects from IndexedDB.'));
    };
  });
};

export const subscribeToUserProjectsChange = (callback: () => void) => {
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

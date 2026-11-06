// Native File System Access API service for live Windows PC / Desktop disk persistence

const DB_NAME = 'DaymarkDB';
const FILE_HANDLE_STORE = 'fileHandles';
const FILE_HANDLE_KEY = 'linkedDiskFileHandle';

let cachedHandle: any = null;

function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export function isFileSystemAccessSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as any).showSaveFilePicker === 'function'
  );
}

export async function getPersistedFileHandle(): Promise<any | null> {
  if (cachedHandle) return cachedHandle;
  if (!isFileSystemAccessSupported()) return null;

  try {
    const db = await openDB();
    if (!db || !db.objectStoreNames.contains(FILE_HANDLE_STORE)) return null;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(FILE_HANDLE_STORE, 'readonly');
        const store = tx.objectStore(FILE_HANDLE_STORE);
        const req = store.get(FILE_HANDLE_KEY);
        req.onsuccess = () => {
          if (req.result) {
            cachedHandle = req.result;
            resolve(req.result);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  } catch (err) {
    console.warn('Error reading persisted file handle:', err);
    return null;
  }
}

export async function persistFileHandle(handle: any): Promise<void> {
  cachedHandle = handle;
  try {
    const db = await openDB();
    if (!db) return;
    if (!db.objectStoreNames.contains(FILE_HANDLE_STORE)) return;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(FILE_HANDLE_STORE, 'readwrite');
        const store = tx.objectStore(FILE_HANDLE_STORE);
        store.put(handle, FILE_HANDLE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch (err) {
    console.warn('Error persisting file handle:', err);
  }
}

export async function removePersistedFileHandle(): Promise<void> {
  cachedHandle = null;
  try {
    const db = await openDB();
    if (!db || !db.objectStoreNames.contains(FILE_HANDLE_STORE)) return;

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(FILE_HANDLE_STORE, 'readwrite');
        const store = tx.objectStore(FILE_HANDLE_STORE);
        store.delete(FILE_HANDLE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch (err) {
    console.warn('Error deleting file handle from IDB:', err);
  }
}

export async function linkLocalDiskFile(fullState: any): Promise<{
  success: boolean;
  name?: string;
  error?: string;
  cancelled?: boolean;
}> {
  if (!isFileSystemAccessSupported()) {
    return {
      success: false,
      error: 'The File System Access API is not supported in this browser. Please use Chrome, Edge, or Brave.',
    };
  }

  try {
    const handle = await (window as any).showSaveFilePicker({
      suggestedName: 'daymark-data.json',
      types: [
        {
          description: 'Daymark Local Database (*.json)',
          accept: {
            'application/json': ['.json'],
          },
        },
      ],
    });

    if (!handle) {
      return { success: false, cancelled: true };
    }

    // Write current state immediately
    const writeSuccess = await writeStateToHandle(handle, fullState);
    if (!writeSuccess) {
      return { success: false, error: 'Could not write data to selected file.' };
    }

    await persistFileHandle(handle);
    try {
      localStorage.setItem('DAYMARK_LINKED_FILENAME', handle.name || 'daymark-data.json');
    } catch {}

    return { success: true, name: handle.name || 'daymark-data.json' };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return { success: false, cancelled: true };
    }
    return { success: false, error: err?.message || 'Failed to link file.' };
  }
}

export async function writeStateToHandle(handle: any, fullState: any): Promise<boolean> {
  try {
    if (!handle) return false;

    // Verify or request write permission
    if (typeof handle.queryPermission === 'function') {
      const permission = await handle.queryPermission({ mode: 'readwrite' });
      if (permission !== 'granted') {
        if (typeof handle.requestPermission === 'function') {
          const req = await handle.requestPermission({ mode: 'readwrite' });
          if (req !== 'granted') return false;
        } else {
          return false;
        }
      }
    }

    const json = JSON.stringify(fullState, null, 2);
    const writable = await handle.createWritable();
    await writable.write(json);
    await writable.close();
    return true;
  } catch (err) {
    console.warn('Error writing to disk file handle:', err);
    return false;
  }
}

export async function syncToDiskFile(fullState: any): Promise<{ success: boolean; name?: string }> {
  const handle = await getPersistedFileHandle();
  if (!handle) return { success: false };

  const success = await writeStateToHandle(handle, fullState);
  return { success, name: handle.name || 'daymark-data.json' };
}

export async function unlinkDiskFile(): Promise<void> {
  await removePersistedFileHandle();
  try {
    localStorage.removeItem('DAYMARK_LINKED_FILENAME');
  } catch {}
}

export function getLinkedFileNameSync(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('DAYMARK_LINKED_FILENAME');
}

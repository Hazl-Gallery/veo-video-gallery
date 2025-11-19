import { VideoItem } from '../types';

const DB_NAME = 'VeoVideoGalleryDB';
const STORE_NAME = 'videos';
const DB_VERSION = 1;

// Open the database
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        // Create object store with 'id' as key path
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};

// Save a video item to the database
export const saveVideoToStorage = async (video: VideoItem): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    // We don't store the ephemeral URL, only the blob and metadata
    // We create a storage object that matches VideoItem but without the 'url' string
    // or we keep 'url' as empty string since it's regenerated on load.
    const storageItem = {
      ...video,
      url: '', // URL is ephemeral, do not store it
    };

    const request = store.put(storageItem);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

// Retrieve all videos from the database
export const getAllVideosFromStorage = async (): Promise<VideoItem[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const items = request.result as VideoItem[];
      // Sort by timestamp descending (newest first)
      items.sort((a, b) => b.timestamp - a.timestamp);
      resolve(items);
    };
    request.onerror = () => reject(request.error);
  });
};

// Delete a video from storage (optional utility)
export const deleteVideoFromStorage = async (id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

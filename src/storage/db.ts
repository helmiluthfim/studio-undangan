import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { InvitationProject, MediaRecord } from '../types';

export const STORAGE_DB_NAME = 'studio-undangan-db';
export const STORAGE_DB_VERSION = 2;
export const PROJECTS_STORE_NAME = 'projects';
export const MEDIA_STORE_NAME = 'media';

interface StudioUndanganDB extends DBSchema {
  projects: {
    key: string;
    value: InvitationProject;
  };
  media: {
    key: string;
    value: MediaRecord;
    indexes: {
      by_projectId: string;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<StudioUndanganDB>> | null = null;

function getDb(): Promise<IDBPDatabase<StudioUndanganDB>> {
  if (!dbPromise) {
    dbPromise = openDB<StudioUndanganDB>(STORAGE_DB_NAME, STORAGE_DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(PROJECTS_STORE_NAME)) {
          db.createObjectStore(PROJECTS_STORE_NAME, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
          const mediaStore = db.createObjectStore(MEDIA_STORE_NAME, { keyPath: 'id' });
          mediaStore.createIndex('by_projectId', 'projectId', { unique: false });
        }
      },
    });
  }
  return dbPromise;
}

export async function listProjects(): Promise<InvitationProject[]> {
  const db = await getDb();
  return db.getAll(PROJECTS_STORE_NAME);
}

export async function getProject(id: string): Promise<InvitationProject | undefined> {
  const db = await getDb();
  return db.get(PROJECTS_STORE_NAME, id);
}

export async function saveProject(project: InvitationProject): Promise<void> {
  const db = await getDb();
  await db.put(PROJECTS_STORE_NAME, project);
}

export async function deleteProjectAndMedia(id: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction([PROJECTS_STORE_NAME, MEDIA_STORE_NAME], 'readwrite');
  await tx.objectStore(PROJECTS_STORE_NAME).delete(id);

  const mediaIndex = tx.objectStore(MEDIA_STORE_NAME).index('by_projectId');
  const keys = await mediaIndex.getAllKeys(id);
  for (const key of keys) {
    await tx.objectStore(MEDIA_STORE_NAME).delete(key);
  }
  await tx.done;
}

export async function saveMedia(record: MediaRecord): Promise<void> {
  const db = await getDb();
  await db.put(MEDIA_STORE_NAME, record);
}

export async function getMediaByProject(projectId: string): Promise<MediaRecord[]> {
  const db = await getDb();
  return db.getAllFromIndex(MEDIA_STORE_NAME, 'by_projectId', projectId);
}

export async function getMedia(id: string): Promise<MediaRecord | undefined> {
  const db = await getDb();
  return db.get(MEDIA_STORE_NAME, id);
}

export async function cloneMediaForProject(
  sourceProjectId: string,
  targetProjectId: string,
): Promise<void> {
  const db = await getDb();
  const sourceRecords = await db.getAllFromIndex(
    MEDIA_STORE_NAME,
    'by_projectId',
    sourceProjectId,
  );
  if (!sourceRecords.length) {
    return;
  }
  const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
  const now = new Date().toISOString();
  for (const rec of sourceRecords) {
    const logicalId = extractLogicalMediaId(sourceProjectId, rec.id);
    const newId = buildMediaKey(targetProjectId, logicalId);
    await tx.store.put({
      ...rec,
      id: newId,
      projectId: targetProjectId,
      createdAt: now,
    });
  }
  await tx.done;
}

export function buildMediaKey(projectId: string, mediaId: string): string {
  return `${projectId}__${mediaId}`;
}

export function extractLogicalMediaId(projectId: string, storedKey: string): string {
  const prefix = `${projectId}__`;
  return storedKey.startsWith(prefix) ? storedKey.slice(prefix.length) : storedKey;
}

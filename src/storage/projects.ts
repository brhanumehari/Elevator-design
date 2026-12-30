import type { ProjectInput } from '../types';
export interface SavedProject { id: string; savedAt: string; input: ProjectInput }
const DB = 'elevator-architect', STORE = 'projects';
function db(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => res(req.result); req.onerror = () => rej(req.error);
  });
}
export async function saveProject(input: ProjectInput): Promise<SavedProject> {
  const p: SavedProject = { id: `${input.projectName}-${Date.now()}`, savedAt: new Date().toISOString(), input };
  try { const d = await db(); await new Promise<void>((res, rej) => {
    const tx = d.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(p);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
  } catch { const all = JSON.parse(localStorage.getItem(DB) || '[]'); all.push(p); localStorage.setItem(DB, JSON.stringify(all)); }
  return p;
}
export async function listProjects(): Promise<SavedProject[]> {
  try { const d = await db(); return await new Promise((res, rej) => {
    const req = d.transaction(STORE).objectStore(STORE).getAll();
    req.onsuccess = () => res(req.result as SavedProject[]); req.onerror = () => rej(req.error); });
  } catch { return JSON.parse(localStorage.getItem(DB) || '[]'); }
}
export async function deleteProject(id: string) {
  try { const d = await db(); d.transaction(STORE, 'readwrite').objectStore(STORE).delete(id); }
  catch { localStorage.setItem(DB, JSON.stringify((await listProjects()).filter((p) => p.id !== id))); }
}

import fs from 'fs';
import path from 'path';
import { createSeedDatabase } from './seed';
import type { VigoDatabase } from '../src/types';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'vigo-db.json');

let memoryDb: VigoDatabase | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDb(): VigoDatabase {
  if (memoryDb) return memoryDb;
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      memoryDb = JSON.parse(raw) as VigoDatabase;
      return memoryDb;
    } catch {
      // Fallback to fresh seed if file corrupted
    }
  }
  const seeded = createSeedDatabase();
  saveDb(seeded);
  return seeded;
}

export function saveDb(db: VigoDatabase): VigoDatabase {
  ensureDataDir();
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
  memoryDb = db;
  return db;
}

export function resetDb(): VigoDatabase {
  const seeded = createSeedDatabase();
  return saveDb(seeded);
}

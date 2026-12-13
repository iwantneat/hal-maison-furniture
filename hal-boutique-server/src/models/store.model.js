import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialDatabase } from '../data/seedData.js';
import { isPostgresEnabled } from '../db/pool.js';
import {
  getDBFromPostgres,
  updateDBInPostgres,
  resetPostgresDatabase,
} from '../db/postgres.repo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE_PATH = path.resolve(__dirname, '../data/database.json');

let dbCache = null;
let writeQueue = Promise.resolve();

async function ensureJsonInitialized() {
  if (dbCache) return dbCache;
  try {
    const raw = await fs.readFile(DB_FILE_PATH, 'utf-8');
    dbCache = JSON.parse(raw);
  } catch {
    dbCache = createInitialDatabase();
    await fs.mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
    await fs.writeFile(DB_FILE_PATH, JSON.stringify(dbCache, null, 2), 'utf-8');
  }
  return dbCache;
}

export async function getDB() {
  if (isPostgresEnabled()) {
    return getDBFromPostgres();
  }
  return ensureJsonInitialized();
}

export async function updateDB(mutator) {
  if (isPostgresEnabled()) {
    return updateDBInPostgres(mutator);
  }
  await ensureJsonInitialized();
  const operation = writeQueue.then(async () => {
    const result = await mutator(dbCache);
    await fs.writeFile(DB_FILE_PATH, JSON.stringify(dbCache, null, 2), 'utf-8');
    return result;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}

export async function resetDB() {
  if (isPostgresEnabled()) {
    return resetPostgresDatabase();
  }
  dbCache = createInitialDatabase();
  await fs.mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
  await fs.writeFile(DB_FILE_PATH, JSON.stringify(dbCache, null, 2), 'utf-8');
  return dbCache;
}

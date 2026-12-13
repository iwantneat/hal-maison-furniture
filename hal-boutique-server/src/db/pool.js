import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { ENV } from '../config/env.js';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCHEMA_SQL_PATH = path.resolve(__dirname, './schema.sql');

let poolInstance = null;

export function isPostgresEnabled() {
  return ENV.STORAGE_DRIVER === 'postgres' && Boolean(ENV.DATABASE_URL);
}

export function getPgPool() {
  if (!isPostgresEnabled()) {
    throw new Error(
      'PostgreSQL chưa được cấu hình. Vui lòng thiết lập biến môi trường DATABASE_URL.'
    );
  }
  if (!poolInstance) {
    poolInstance = new Pool({
      connectionString: ENV.DATABASE_URL,
      max: Number(process.env.PG_POOL_MAX) || 12,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 8000,
      ssl: ENV.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    poolInstance.on('error', (err) => {
      console.error('[HAL MAISON PostgreSQL Pool Error]:', err.message);
    });
  }
  return poolInstance;
}

export async function waitForPostgres(maxRetries = 15, delayMs = 2000) {
  const pool = getPgPool();
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await pool.query('SELECT 1');
      return true;
    } catch (err) {
      console.warn(
        `[HAL MAISON PostgreSQL] Đang chờ kết nối PostgreSQL (${attempt}/${maxRetries}): ${err.message}`
      );
      if (attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return false;
}

export async function applySchemaDDL(clientOrPool) {
  const ddl = await fs.readFile(SCHEMA_SQL_PATH, 'utf-8');
  await clientOrPool.query(ddl);
}

export async function pingPostgres() {
  if (!isPostgresEnabled()) return { connected: false, driver: 'json' };
  const start = Date.now();
  const pool = getPgPool();
  await pool.query('SELECT 1');
  return {
    connected: true,
    driver: 'postgresql',
    latencyMs: Date.now() - start,
  };
}

export async function closePgPool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}

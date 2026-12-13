function buildDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL.trim();
  }
  if (process.env.PGHOST) {
    const user = encodeURIComponent(process.env.PGUSER || 'halmaison');
    const pass = encodeURIComponent(process.env.PGPASSWORD || 'halmaison_secret_2026');
    const host = process.env.PGHOST;
    const port = process.env.PGPORT || '5432';
    const db = process.env.PGDATABASE || 'halmaison_db';
    return `postgresql://${user}:${pass}@${host}:${port}/${db}`;
  }
  return '';
}

const resolvedDbUrl = buildDatabaseUrl();

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'hal-maison-luxury-furniture-secret-key-2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || '*',
  PUBLIC_SERVER_URL: (process.env.PUBLIC_SERVER_URL || '').replace(/\/+$/, ''),
  DATABASE_URL: resolvedDbUrl,
  DATABASE_SSL:
    process.env.DATABASE_SSL === 'true' ||
    process.env.PGSSLMODE === 'require' ||
    /sslmode=require/i.test(resolvedDbUrl),
  // Explicit storage mode: 'postgres' when DATABASE_URL/PGHOST is set, otherwise 'json' fallback for offline dev/test
  STORAGE_DRIVER:
    process.env.STORAGE_DRIVER || (resolvedDbUrl ? 'postgres' : 'json'),
};

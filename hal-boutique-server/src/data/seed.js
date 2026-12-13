import { resetDB } from '../models/store.model.js';
import { isPostgresEnabled, closePgPool } from '../db/pool.js';

try {
  const mode = isPostgresEnabled() ? 'PostgreSQL' : 'Local JSON Fallback';
  const db = await resetDB();
  console.log(
    `[HAL MAISON] Seeded ${mode} database successfully: ${db.products.length} luxury furniture products, ${db.categories.length} categories, ${db.users.length} accounts.`
  );
} finally {
  await closePgPool();
}

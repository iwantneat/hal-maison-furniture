import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { fileURLToPath } from 'node:url';

import { ENV } from './src/config/env.js';
import { getDB } from './src/models/store.model.js';
import { isPostgresEnabled, pingPostgres, closePgPool } from './src/db/pool.js';
import { UPLOADS_ROOT } from './src/controllers/admin.controller.js';
import productsRouter from './src/routers/products.route.js';
import authenticateRouter from './src/routers/authenticate.route.js';
import ordersRouter from './src/routers/orders.route.js';
import contentRouter from './src/routers/content.route.js';
import consultationsRouter from './src/routers/consultations.route.js';
import adminRouter from './src/routers/admin.route.js';
import apiDocsRouter from './src/routers/apidocs.route.js';
import { notFoundHandler, errorHandler } from './src/middlewares/error.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLIENT_DIST_DIR = path.resolve(__dirname, '../hal-boutique-client/dist');
const CLIENT_DIST_INDEX = path.join(CLIENT_DIST_DIR, 'index.html');

const app = express();

app.use(
  cors({
    origin: ENV.CLIENT_ORIGIN === '*' ? true : ENV.CLIENT_ORIGIN,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Static serving for uploaded product & editorial images
app.use('/uploads', express.static(UPLOADS_ROOT));

async function sendApiInfo(_req, res, next) {
  try {
    const db = await getDB();
    res.json({
      brand: 'HAL MAISON — Bespoke Luxury Furniture & Interior Atelier',
      engine: 'Node.js + Express REST API',
      database: isPostgresEnabled() ? 'PostgreSQL' : 'Local JSON Fallback',
      version: db.meta?.version || '2.2.0',
      catalogCount: db.products.length,
      endpoints: {
        interactiveDocs: '/api-docs',
        openApiJson: '/api/openapi.json',
        health: '/api/health',
        home: '/api/content/home',
        products: '/api/products',
        categories: '/api/products/categories',
        auth: '/api/auth',
        orders: '/api/orders',
        showrooms: '/api/content/showrooms',
        articles: '/api/content/articles',
        consultations: '/api/consultations',
        admin: '/api/admin',
        uploads: '/uploads',
      },
    });
  } catch (err) {
    next(err);
  }
}

app.get('/api/info', sendApiInfo);

app.get('/api/health', async (_req, res, next) => {
  try {
    const [db, pgStatus] = await Promise.all([getDB(), pingPostgres()]);
    res.json({
      status: 200,
      ok: true,
      service: 'hal-maison-furniture-api',
      database: pgStatus,
      products: db.products.length,
      categories: db.categories.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

// Interactive API docs & OpenAPI JSON
app.use('/api-docs', apiDocsRouter);
app.use('/api', apiDocsRouter);

// Primary RESTful API routes
app.use('/api/products', productsRouter);
app.use('/api/auth', authenticateRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/content', contentRouter);
app.use('/api/consultations', consultationsRouter);
app.use('/api/admin', adminRouter);

// Backward-compatible route prefixes
app.use('/products', productsRouter);
app.use('/auth', authenticateRouter);

// Unified production static SPA serving (used on Render / unified cloud deploys)
const shouldServeClient =
  (ENV.NODE_ENV === 'production' || process.env.SERVE_CLIENT === 'true') &&
  fs.existsSync(CLIENT_DIST_INDEX);

if (shouldServeClient) {
  app.use(express.static(CLIENT_DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(CLIENT_DIST_INDEX);
  });
} else {
  app.get('/', sendApiInfo);
}

app.use(notFoundHandler);
app.use(errorHandler);

const isMainModule =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isMainModule) {
  await getDB();
  const server = app.listen(ENV.PORT, '0.0.0.0', () => {
    console.log(
      `[HAL MAISON API] Express running on http://0.0.0.0:${ENV.PORT} (Database: ${
        isPostgresEnabled() ? 'PostgreSQL' : 'JSON Fallback'
      }, StaticSPA: ${shouldServeClient})`
    );
  });

  const shutdown = async (signal) => {
    console.log(`[HAL MAISON API] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await closePgPool();
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

export default app;

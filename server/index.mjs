import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { openDatabase } from './db.mjs';
import { createApp } from './app.mjs';
import { ensureSeedUser } from './auth.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const PORT = Number(process.env.PORT || 3001);
const DB_PATH = path.resolve(
  rootDir,
  process.env.CODEMAXX_DB_PATH || './server/data/codemaxx.sqlite'
);

async function start() {
  const db = await openDatabase(DB_PATH);
  ensureSeedUser(db, 'usuario123', 'usuario123', 'usuario123');
  const app = createApp(db);

  // Serve built frontend in production mode with COOP/COEP headers for Pyodide SharedArrayBuffer
  const distDir = path.join(rootDir, 'dist');
  if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
    app.use((_req, res, next) => {
      res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      next();
    });
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, '127.0.0.1', () => {
    console.log(`[CodeMaxx API] Listening on http://127.0.0.1:${PORT} (SQLite: ${DB_PATH})`);
  });

  const shutdown = () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[CodeMaxx API] Fatal startup error:', err);
  process.exit(1);
});

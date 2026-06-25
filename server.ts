/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import apiRouter from './src/server/api.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase body-parser limits for Base64 document uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // API Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // API router
  app.use('/api', apiRouter);

  // Serve uploaded files statically
  const uploadsPath = path.join(process.cwd(), 'data', 'uploads');
  app.use('/uploads', express.static(uploadsPath));

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware integrated in Development mode');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Support SPA routing
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Static dist serving integrated in Production mode');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`E-Visa Platform server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

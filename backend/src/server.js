import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import publicRoutes from './routes/publicRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.disable('x-powered-by');
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS']
}));
app.use(express.json({ limit: '1mb' }));

app.use('/api', publicRoutes);

const distPath = path.resolve(__dirname, '../../frontend/dist');
const publicPath = path.resolve(__dirname, '../../frontend/public');

function sendSeoFile(filename, contentType, res, next) {
  const candidates = [path.join(distPath, filename), path.join(publicPath, filename)];
  const target = candidates.find((filePath) => fs.existsSync(filePath));
  if (!target) return next();

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  res.setHeader('CDN-Cache-Control', 'public, max-age=86400');
  res.setHeader('Cloudflare-CDN-Cache-Control', 'public, max-age=86400');
  return res.sendFile(target, { cacheControl: false });
}

app.get('/sitemap.xml', (_req, res, next) =>
  sendSeoFile('sitemap.xml', 'application/xml; charset=utf-8', res, next)
);

app.get('/robots.txt', (_req, res, next) =>
  sendSeoFile('robots.txt', 'text/plain; charset=utf-8', res, next)
);

// Serve built frontend in production if frontend/dist exists
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath, {
    setHeaders(res, filePath) {
      if (filePath.endsWith(`${path.sep}index.html`)) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      } else if (filePath.includes(`${path.sep}assets${path.sep}`) || filePath.includes(`${path.sep}images${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=604800');
      }
    }
  }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.sendFile(path.join(distPath, 'index.html'), { cacheControl: false });
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Tours & Travels in Madurai API listening on http://localhost:${PORT}`);
});

import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const DEFAULT_SITE_URL = 'https://toursandtravelsinmadurai.in';

function siteUrlPlugin() {
  return {
    name: 'site-url-seo-plugin',
    closeBundle() {
      const rawUrl = (process.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
      if (!rawUrl || rawUrl === DEFAULT_SITE_URL) return;
      const distDir = path.resolve(process.cwd(), 'dist');
      for (const file of ['index.html', 'robots.txt', 'sitemap.xml']) {
        const target = path.join(distDir, file);
        if (fs.existsSync(target)) {
          const updated = fs.readFileSync(target, 'utf8').split(DEFAULT_SITE_URL).join(rawUrl);
          fs.writeFileSync(target, updated, 'utf8');
        }
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), siteUrlPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
});

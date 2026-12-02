import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

function serveDataDirPlugin(): Plugin {
  const dataDir = path.resolve(__dirname, 'data');
  return {
    name: 'serve-data-dir',
    configureServer(server) {
      server.middlewares.use('/data', (req, res, next) => {
        const cleanUrl = (req.url || '/').split('?')[0].replace(/^\/+/, '');
        const filePath = path.join(dataDir, cleanUrl);
        if (filePath.startsWith(dataDir) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      const distDataDir = path.resolve(__dirname, 'dist', 'data');
      if (fs.existsSync(dataDir)) {
        fs.mkdirSync(distDataDir, { recursive: true });
        for (const file of fs.readdirSync(dataDir)) {
          if (file.endsWith('.json')) {
            fs.copyFileSync(path.join(dataDir, file), path.join(distDataDir, file));
          }
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), serveDataDirPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});

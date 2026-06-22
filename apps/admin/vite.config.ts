import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

const DOCS_ROOT = path.resolve(__dirname, '../../../../docs');

// Vite plugin: serve docs markdown files at /api/docs/**
const serveDocsPlugin = {
  name: 'serve-docs',
  configureServer(server: { middlewares: { use: (path: string, fn: (req: { url?: string }, res: { setHeader: (k: string, v: string) => void; end: (d: string) => void; statusCode: number }) => void) => void } }) {
    server.middlewares.use('/api/docs', (req, res) => {
      const relPath = (req.url || '').replace(/^\//, '');
      const filePath = path.join(DOCS_ROOT, relPath);
      if (relPath.endsWith('.md') && fs.existsSync(filePath)) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.end(fs.readFileSync(filePath, 'utf-8'));
      } else {
        res.statusCode = 404;
        res.end('Not found');
      }
    });
  },
};

export default defineConfig({
  plugins: [react(), serveDocsPlugin],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@lms/api-client': path.resolve(__dirname, '../../packages/api-client/src/index.ts'),
    },
  },
  server: { port: 3005, host: true },
});

import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');
  for (const key of ['EDITOR_PASSCODE', 'EDITOR_SHORTCUT_PIN', 'EDITOR_SESSION_SECRET', 'CMS_DATA_DIR', 'BLOB_READ_WRITE_TOKEN', 'BLOB_STORE_ID']) {
    if (env[key] && !process.env[key]) process.env[key] = env[key];
  }
  return {
  plugins: [
    { name: 'stem-content-api', configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (new URL(req.url, 'http://localhost').pathname !== '/api/editor') return next();
        const { default: handler } = await import('./api/editor.js');
        return handler(req, res);
      });
    } },
    react(),
    tailwindcss()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
  };
})

const path = require('path');
const fs = require('fs');

module.exports = {
  root: 'src',
  server: {
    port: 5173,
    strictPort: true,
    fs: { allow: [path.resolve(__dirname)] },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, '')
      }
    }
  },
  plugins: [
    {
      name: 'external-js-resolver',
      resolveId(id) {
        if (id.startsWith('/js/')) {
          // resolve to the actual file inside frontend/js (no /@fs in HTML)
          return path.resolve(__dirname, id.slice(1));
        }
      },
      load(id) {
        // serve the file contents when the resolved id is inside the frontend folder
        if (id && id.startsWith(path.resolve(__dirname))) {
          return fs.readFileSync(id, 'utf-8');
        }
      }
    }
  ]
};
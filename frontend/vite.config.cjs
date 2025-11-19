const path = require('path');
const fs = require('fs');

module.exports = {
  root: 'src',
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      // allow serving files from the frontend folder (parent of src)
      allow: [path.resolve(__dirname)]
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
// Local runner entrypoint (delegates to shared api/_lib/server.js)
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

// Load .env / .env.local if present (Node 20.12+ / 24 native)
for (const envName of ['.env.local', '.env']) {
  const envPath = path.join(__dirname, '..', envName);
  if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
    try { process.loadEnvFile(envPath); } catch {}
  }
}

const { initDatabase, DB_DRIVER } = require('../api/_lib/db');
const { handleRequest, PORT } = require('../api/_lib/server');

initDatabase()
  .then(() => {
    const server = http.createServer(handleRequest);
    server.listen(PORT, () => {
      console.log(`SiapLulus server running on http://localhost:${PORT} (db: ${DB_DRIVER})`);
    });
  })
  .catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });

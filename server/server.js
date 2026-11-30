// Local runner entrypoint (delegates to shared api/_lib/server.js)
const http = require('node:http');
const { initDatabase } = require('../api/_lib/db');
const { handleRequest, PORT } = require('../api/_lib/server');

initDatabase()
  .then(() => {
    const server = http.createServer(handleRequest);
    server.listen(PORT, () => {
      console.log(`SiapLulus server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });

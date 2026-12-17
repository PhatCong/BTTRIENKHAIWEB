import app from './app.js';
import { parsePort } from './utils/validation.js';

const port = parsePort(process.env.PORT);
// Render requires a public bind address, not localhost only.
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Server dang hoat dong tren cong ${port}.`);
  console.log(`Local URL: http://localhost:${port}/health`);
});

server.on('error', (error) => {
  console.error('Khong the khoi dong server:', error.message);
  process.exitCode = 1;
});

function shutdown(signal) {
  console.log(`${signal}: dang dong server...`);
  const forceExit = setTimeout(() => process.exit(1), 10000);
  forceExit.unref();
  server.close((error) => {
    clearTimeout(forceExit);
    if (error) console.error(error.message);
    process.exit(error ? 1 : 0);
  });
}
process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

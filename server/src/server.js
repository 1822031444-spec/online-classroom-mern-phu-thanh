import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { seedDatabase } from './seedData.js';

const port = Number(process.env.PORT) || 5000;

await connectDatabase();
if (process.env.SEED_DATA === 'true') await seedDatabase();
const server = app.listen(port, () => console.log(`API running at http://localhost:${port}`));

async function shutdown() {
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { seedDatabase } from './seedData.js';

try {
  await connectDatabase();
  await seedDatabase({ reset: process.argv.includes('--reset') });
} finally {
  await disconnectDatabase();
}

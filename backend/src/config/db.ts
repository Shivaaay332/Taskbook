import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

// 1. Get the database connection string from your .env file
const connectionString = `${process.env.DATABASE_URL}`;

// 2. Create a connection pool using the standard 'pg' driver
const pool = new Pool({ connectionString });

// 3. Pass that pool to Prisma's new pg adapter
const adapter = new PrismaPg(pool);

// 4. Initialize the Prisma Client with the adapter
const prisma = new PrismaClient({
  adapter,
  log: ['query', 'info', 'warn', 'error'], // Logs queries for debugging
});

export default prisma;
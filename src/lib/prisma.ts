import { PrismaClient } from '@prisma/client';
import path from 'path';
import fs from 'fs';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getDatabaseUrl(): string {
  const dataDir = process.env.DATA_DIR;
  if (!dataDir) {
    if (process.env.DATABASE_URL) {
      if (process.env.DATABASE_URL.startsWith('file:')) {
        const rawPath = process.env.DATABASE_URL.replace(/^file:/, '');
        // Prisma resolves relative SQLite paths against prisma/schema.prisma's directory.
        const resolved = path.isAbsolute(rawPath)
          ? rawPath
          : path.resolve(process.cwd(), 'prisma', rawPath);
        return `file:${resolved}`;
      }
      return process.env.DATABASE_URL;
    }
    return `file:${path.resolve(process.cwd(), 'prisma', 'dev.db')}`;
  }

  // If using a non-file database (e.g., MongoDB), use DATABASE_URL directly.
  if (
    process.env.DATABASE_URL &&
    !process.env.DATABASE_URL.startsWith('file:')
  ) {
    return process.env.DATABASE_URL;
  }

  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  } catch (e) {
    console.error('Failed to create DATA_DIR:', e);
  }

  const targetDb = path.join(dataDir, 'app.db');
  const seedFile = path.join(process.cwd(), 'seed.sqlite');
  if (!fs.existsSync(targetDb)) {
    if (fs.existsSync(/*turbopackIgnore: true*/ seedFile)) {
      try {
        fs.copyFileSync(seedFile, targetDb);
        console.log(`Copied seed database to ${targetDb}`);
      } catch (err) {
        console.error(`Failed to copy seed database:`, err);
      }
    }
  }

  return `file:${path.resolve(targetDb)}`;
}

const resolvedDbUrl = getDatabaseUrl();
process.env.DATABASE_URL = resolvedDbUrl;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolvedDbUrl,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | null = null;

export function initializeDatabaseConnection(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });
  }
  return prisma;
}

export function closeDatabaseConnection(): Promise<void> {
  if (prisma) {
    return prisma.$disconnect();
  }
  return Promise.resolve();
}

export function getDatabaseClient(): PrismaClient {
  if (!prisma) {
    throw new Error('Database connection not initialized. Call initializeDatabaseConnection() first.');
  }
  return prisma;
}

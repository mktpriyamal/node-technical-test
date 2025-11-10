import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function setupTestDatabase() {
  // Clean up existing test data
  await prisma.customerAccount.deleteMany({});
}

export async function teardownTestDatabase() {
  await prisma.customerAccount.deleteMany({});
  await prisma.$disconnect();
}

export async function seedTestData() {
  await prisma.customerAccount.create({
    data: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phoneNumber: '555-0100',
      city: 'New York',
      state: 'NY',
      country: 'USA',
    },
  });

  await prisma.customerAccount.create({
    data: {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      phoneNumber: '555-0101',
      city: 'Los Angeles',
      state: 'CA',
      country: 'USA',
    },
  });
}

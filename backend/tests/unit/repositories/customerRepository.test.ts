import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { CustomerRepository } from '../../../src/repositories/customerRepository';
import { DatabaseError } from '../../../src/types/errors';
import { CreateCustomerData, UpdateCustomerData } from '../../../src/types/customer';

// Mock PrismaClient
vi.mock('@prisma/client', () => {
  const mockPrismaClient = {
    customerAccount: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
  return {
    PrismaClient: vi.fn(() => mockPrismaClient),
    Prisma: {
      PrismaClientKnownRequestError: class PrismaClientKnownRequestError extends Error {
        code: string;
        constructor(message: string, { code }: { code: string }) {
          super(message);
          this.code = code;
          this.name = 'PrismaClientKnownRequestError';
        }
      },
    },
  };
});

describe('CustomerRepository', () => {
  let repository: CustomerRepository;
  let prisma: PrismaClient;

  beforeEach(() => {
    prisma = new PrismaClient();
    repository = new CustomerRepository(prisma);
    vi.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new customer with valid data', async () => {
      const createData: CreateCustomerData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phoneNumber: '555-1234',
      };

      const mockCustomer = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        ...createData,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-01'),
      };

      vi.mocked(prisma.customerAccount.create).mockResolvedValue(mockCustomer);

      const result = await repository.create(createData);

      expect(result).toEqual(mockCustomer);
      expect(prisma.customerAccount.create).toHaveBeenCalledWith({
        data: createData,
      });
    });

    it('should throw DatabaseError on Prisma error', async () => {
      const createData: CreateCustomerData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
      };

      vi.mocked(prisma.customerAccount.create).mockRejectedValue(
        new Error('Database connection failed')
      );

      await expect(repository.create(createData)).rejects.toThrow(DatabaseError);
    });
  });

  describe('findAll', () => {
    it('should return all customer records', async () => {
      const mockCustomers = [
        {
          id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phoneNumber: null,
          address: null,
          city: null,
          state: null,
          country: null,
          dateCreated: new Date('2024-01-01'),
        },
        {
          id: '2',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
          phoneNumber: null,
          address: null,
          city: null,
          state: null,
          country: null,
          dateCreated: new Date('2024-01-02'),
        },
      ];

      vi.mocked(prisma.customerAccount.findMany).mockResolvedValue(mockCustomers);

      const result = await repository.findAll();

      expect(result).toEqual(mockCustomers);
      expect(prisma.customerAccount.findMany).toHaveBeenCalledWith({
        orderBy: { dateCreated: 'desc' },
      });
    });

    it('should throw DatabaseError on failure', async () => {
      vi.mocked(prisma.customerAccount.findMany).mockRejectedValue(
        new Error('Database error')
      );

      await expect(repository.findAll()).rejects.toThrow(DatabaseError);
    });
  });

  describe('findById', () => {
    it('should return customer when ID exists', async () => {
      const mockCustomer = {
        id: '123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phoneNumber: null,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-01'),
      };

      vi.mocked(prisma.customerAccount.findUnique).mockResolvedValue(mockCustomer);

      const result = await repository.findById('123');

      expect(result).toEqual(mockCustomer);
      expect(prisma.customerAccount.findUnique).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });

    it('should return null when ID does not exist', async () => {
      vi.mocked(prisma.customerAccount.findUnique).mockResolvedValue(null);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should throw DatabaseError on failure', async () => {
      vi.mocked(prisma.customerAccount.findUnique).mockRejectedValue(
        new Error('Database error')
      );

      await expect(repository.findById('123')).rejects.toThrow(DatabaseError);
    });
  });

  describe('findByEmail', () => {
    it('should return customer when email exists', async () => {
      const mockCustomer = {
        id: '123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phoneNumber: null,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-01'),
      };

      vi.mocked(prisma.customerAccount.findUnique).mockResolvedValue(mockCustomer);

      const result = await repository.findByEmail('john@example.com');

      expect(result).toEqual(mockCustomer);
      expect(prisma.customerAccount.findUnique).toHaveBeenCalledWith({
        where: { email: 'john@example.com' },
      });
    });

    it('should return null when email does not exist', async () => {
      vi.mocked(prisma.customerAccount.findUnique).mockResolvedValue(null);

      const result = await repository.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });

    it('should throw DatabaseError on failure', async () => {
      vi.mocked(prisma.customerAccount.findUnique).mockRejectedValue(
        new Error('Database error')
      );

      await expect(repository.findByEmail('test@example.com')).rejects.toThrow(DatabaseError);
    });
  });

  describe('update', () => {
    it('should update customer with valid data', async () => {
      const updateData: UpdateCustomerData = {
        firstName: 'Jane',
        email: 'jane@example.com',
      };

      const mockUpdatedCustomer = {
        id: '123',
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        phoneNumber: null,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-01'),
      };

      vi.mocked(prisma.customerAccount.update).mockResolvedValue(mockUpdatedCustomer);

      const result = await repository.update('123', updateData);

      expect(result).toEqual(mockUpdatedCustomer);
      expect(prisma.customerAccount.update).toHaveBeenCalledWith({
        where: { id: '123' },
        data: updateData,
      });
    });

    it('should throw DatabaseError on failure', async () => {
      vi.mocked(prisma.customerAccount.update).mockRejectedValue(
        new Error('Database error')
      );

      await expect(repository.update('123', { firstName: 'Jane' })).rejects.toThrow(DatabaseError);
    });
  });

  describe('delete', () => {
    it('should delete customer successfully', async () => {
      vi.mocked(prisma.customerAccount.delete).mockResolvedValue({
        id: '123',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        phoneNumber: null,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-01'),
      });

      await repository.delete('123');

      expect(prisma.customerAccount.delete).toHaveBeenCalledWith({
        where: { id: '123' },
      });
    });

    it('should throw DatabaseError on failure', async () => {
      vi.mocked(prisma.customerAccount.delete).mockRejectedValue(
        new Error('Database error')
      );

      await expect(repository.delete('123')).rejects.toThrow(DatabaseError);
    });
  });
});

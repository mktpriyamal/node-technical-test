import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CustomerService } from '../../../src/services/customerService';
import { CustomerRepository } from '../../../src/repositories/customerRepository';
import { ValidationError, NotFoundError, ConflictError } from '../../../src/types/errors';
import { CustomerAccount } from '../../../src/types/customer';
import { CreateCustomerDto, UpdateCustomerDto } from '../../../src/services/validation';

// Mock CustomerRepository
vi.mock('../../../src/repositories/customerRepository');

describe('CustomerService', () => {
  let service: CustomerService;
  let mockRepository: CustomerRepository;

  beforeEach(() => {
    mockRepository = {
      create: vi.fn(),
      findAll: vi.fn(),
      findById: vi.fn(),
      findByEmail: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    } as any;
    service = new CustomerService(mockRepository);
    vi.clearAllMocks();
  });

  describe('createCustomer', () => {
    it('should create customer with valid data', async () => {
      const createData: CreateCustomerDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phoneNumber: '555-1234',
      };

      const mockCustomer: CustomerAccount = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        ...createData,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-01'),
      };

      vi.mocked(mockRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(mockRepository.create).mockResolvedValue(mockCustomer);

      const result = await service.createCustomer(createData);

      expect(result).toEqual(mockCustomer);
      expect(mockRepository.findByEmail).toHaveBeenCalledWith(createData.email);
      expect(mockRepository.create).toHaveBeenCalledWith(createData);
    });

    it('should throw ConflictError when email already exists', async () => {
      const createData: CreateCustomerDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
      };

      const existingCustomer: CustomerAccount = {
        id: '456e7890-f12b-34c5-d678-901234567890',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'john.doe@example.com',
        phoneNumber: null,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-01'),
      };

      vi.mocked(mockRepository.findByEmail).mockResolvedValue(existingCustomer);

      await expect(service.createCustomer(createData)).rejects.toThrow(ConflictError);
      await expect(service.createCustomer(createData)).rejects.toThrow('Email address already exists');
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should throw ValidationError when required fields are missing', async () => {
      const invalidData = {
        firstName: '',
        lastName: 'Doe',
        email: 'john@example.com',
      } as CreateCustomerDto;

      await expect(service.createCustomer(invalidData)).rejects.toThrow(ValidationError);
      expect(mockRepository.findByEmail).not.toHaveBeenCalled();
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getAllCustomers', () => {
    it('should return data from repository', async () => {
      const mockCustomers: CustomerAccount[] = [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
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
          id: '456e7890-f12b-34c5-d678-901234567890',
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

      vi.mocked(mockRepository.findAll).mockResolvedValue(mockCustomers);

      const result = await service.getAllCustomers();

      expect(result).toEqual(mockCustomers);
      expect(mockRepository.findAll).toHaveBeenCalled();
    });
  });

  describe('getCustomerById', () => {
    it('should return customer when ID exists', async () => {
      const customerId = '123e4567-e89b-12d3-a456-426614174000';
      const mockCustomer: CustomerAccount = {
        id: customerId,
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

      vi.mocked(mockRepository.findById).mockResolvedValue(mockCustomer);

      const result = await service.getCustomerById(customerId);

      expect(result).toEqual(mockCustomer);
      expect(mockRepository.findById).toHaveBeenCalledWith(customerId);
    });

    it('should throw NotFoundError when ID does not exist', async () => {
      const nonExistentId = '789abcde-f012-4456-8890-abcdef123456';
      vi.mocked(mockRepository.findById).mockResolvedValue(null);

      await expect(service.getCustomerById(nonExistentId)).rejects.toThrow(NotFoundError);
      await expect(service.getCustomerById(nonExistentId)).rejects.toThrow(`Customer with id ${nonExistentId} not found`);
    });
  });

  describe('updateCustomer', () => {
    it('should update customer with valid data', async () => {
      const customerId = '123e4567-e89b-12d3-a456-426614174000';
      const updateData: UpdateCustomerDto = {
        firstName: 'Jane',
        email: 'jane@example.com',
      };

      const existingCustomer: CustomerAccount = {
        id: customerId,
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

      const updatedCustomer: CustomerAccount = {
        ...existingCustomer,
        firstName: 'Jane',
        email: 'jane@example.com',
      };

      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(null);
      vi.mocked(mockRepository.update).mockResolvedValue(updatedCustomer);

      const result = await service.updateCustomer(customerId, updateData);

      expect(result).toEqual(updatedCustomer);
      expect(mockRepository.findById).toHaveBeenCalledWith(customerId);
      expect(mockRepository.findByEmail).toHaveBeenCalledWith('jane@example.com');
      expect(mockRepository.update).toHaveBeenCalledWith(customerId, updateData);
    });

    it('should throw ConflictError when email already exists for another customer', async () => {
      const customerId = '123e4567-e89b-12d3-a456-426614174000';
      const anotherCustomerId = '456e7890-f12b-34c5-d678-901234567890';
      const updateData: UpdateCustomerDto = {
        email: 'existing@example.com',
      };

      const existingCustomer: CustomerAccount = {
        id: customerId,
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

      const anotherCustomer: CustomerAccount = {
        id: anotherCustomerId,
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'existing@example.com',
        phoneNumber: null,
        address: null,
        city: null,
        state: null,
        country: null,
        dateCreated: new Date('2024-01-02'),
      };

      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.findByEmail).mockResolvedValue(anotherCustomer);

      await expect(service.updateCustomer(customerId, updateData)).rejects.toThrow(ConflictError);
      await expect(service.updateCustomer(customerId, updateData)).rejects.toThrow('Email address already exists');
      expect(mockRepository.update).not.toHaveBeenCalled();
    });
  });

  describe('deleteCustomer', () => {
    it('should delete customer when ID exists', async () => {
      const customerId = '123e4567-e89b-12d3-a456-426614174000';
      const existingCustomer: CustomerAccount = {
        id: customerId,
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

      vi.mocked(mockRepository.findById).mockResolvedValue(existingCustomer);
      vi.mocked(mockRepository.delete).mockResolvedValue(undefined);

      await service.deleteCustomer(customerId);

      expect(mockRepository.findById).toHaveBeenCalledWith(customerId);
      expect(mockRepository.delete).toHaveBeenCalledWith(customerId);
    });

    it('should throw NotFoundError when ID does not exist', async () => {
      const nonExistentId = '789abcde-f012-4456-8890-abcdef123456';
      vi.mocked(mockRepository.findById).mockResolvedValue(null);

      await expect(service.deleteCustomer(nonExistentId)).rejects.toThrow(NotFoundError);
      await expect(service.deleteCustomer(nonExistentId)).rejects.toThrow(`Customer with id ${nonExistentId} not found`);
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });
  });
});

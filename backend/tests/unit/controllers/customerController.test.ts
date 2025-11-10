import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { CustomerController } from '../../../src/api/controllers/customerController';
import { CustomerService } from '../../../src/services/customerService';
import { ValidationError, NotFoundError, ConflictError } from '../../../src/types/errors';
import { CustomerAccount } from '../../../src/types/customer';

describe('CustomerController', () => {
  let controller: CustomerController;
  let mockService: CustomerService;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  const mockCustomer: CustomerAccount = {
    id: '123',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phoneNumber: '555-1234',
    address: '123 Main St',
    city: 'Springfield',
    state: 'IL',
    country: 'USA',
    dateCreated: new Date('2024-01-01'),
  };

  beforeEach(() => {
    mockService = {
      createCustomer: vi.fn(),
      getAllCustomers: vi.fn(),
      getCustomerById: vi.fn(),
      updateCustomer: vi.fn(),
      deleteCustomer: vi.fn(),
    } as unknown as CustomerService;

    controller = new CustomerController(mockService);

    mockRequest = {
      body: {},
      params: {},
    };

    mockResponse = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      send: vi.fn().mockReturnThis(),
    };

    mockNext = vi.fn();
  });

  describe('createCustomer', () => {
    it('should return 201 with valid data', async () => {
      const createData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
      };

      mockRequest.body = createData;
      vi.mocked(mockService.createCustomer).mockResolvedValue(mockCustomer);

      await controller.createCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockService.createCustomer).toHaveBeenCalledWith(createData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockCustomer,
      });
    });

    it('should call next with error for invalid data', async () => {
      const error = new ValidationError('First name is required');
      mockRequest.body = { email: 'test@example.com' };
      vi.mocked(mockService.createCustomer).mockRejectedValue(error);

      await controller.createCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });

    it('should call next with error for duplicate email', async () => {
      const error = new ConflictError('Email address already exists');
      mockRequest.body = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'existing@example.com',
      };
      vi.mocked(mockService.createCustomer).mockRejectedValue(error);

      await controller.createCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('getAllCustomers', () => {
    it('should return 200 with customer array', async () => {
      const customers = [mockCustomer];
      vi.mocked(mockService.getAllCustomers).mockResolvedValue(customers);

      await controller.getAllCustomers(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockService.getAllCustomers).toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: customers,
      });
    });
  });

  describe('getCustomerById', () => {
    it('should return 200 with customer', async () => {
      mockRequest.params = { id: '123' };
      vi.mocked(mockService.getCustomerById).mockResolvedValue(mockCustomer);

      await controller.getCustomerById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockService.getCustomerById).toHaveBeenCalledWith('123');
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockCustomer,
      });
    });

    it('should call next with error for non-existing ID', async () => {
      const error = new NotFoundError('Customer with id 999 not found');
      mockRequest.params = { id: '999' };
      vi.mocked(mockService.getCustomerById).mockRejectedValue(error);

      await controller.getCustomerById(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('updateCustomer', () => {
    it('should return 200 with updated customer', async () => {
      const updateData = { firstName: 'Jane' };
      const updatedCustomer = { ...mockCustomer, firstName: 'Jane' };

      mockRequest.params = { id: '123' };
      mockRequest.body = updateData;
      vi.mocked(mockService.updateCustomer).mockResolvedValue(updatedCustomer);

      await controller.updateCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockService.updateCustomer).toHaveBeenCalledWith('123', updateData);
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: updatedCustomer,
      });
    });

    it('should call next with error for non-existing ID', async () => {
      const error = new NotFoundError('Customer with id 999 not found');
      mockRequest.params = { id: '999' };
      mockRequest.body = { firstName: 'Jane' };
      vi.mocked(mockService.updateCustomer).mockRejectedValue(error);

      await controller.updateCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('deleteCustomer', () => {
    it('should return 204 on success', async () => {
      mockRequest.params = { id: '123' };
      vi.mocked(mockService.deleteCustomer).mockResolvedValue(undefined);

      await controller.deleteCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockService.deleteCustomer).toHaveBeenCalledWith('123');
      expect(mockResponse.status).toHaveBeenCalledWith(204);
      expect(mockResponse.send).toHaveBeenCalled();
    });

    it('should call next with error for non-existing ID', async () => {
      const error = new NotFoundError('Customer with id 999 not found');
      mockRequest.params = { id: '999' };
      vi.mocked(mockService.deleteCustomer).mockRejectedValue(error);

      await controller.deleteCustomer(
        mockRequest as Request,
        mockResponse as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });
});

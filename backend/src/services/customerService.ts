import { CustomerRepository } from '../repositories/customerRepository';
import { CustomerAccount } from '../types/customer';
import { ValidationError, ValidationErrorDetail, NotFoundError, ConflictError } from '../types/errors';
import { createCustomerSchema, updateCustomerSchema, CreateCustomerDto, UpdateCustomerDto } from './validation';

export class CustomerService {
  constructor(private repository: CustomerRepository) {}

  private validateUuid(id: string): void {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      const detail: ValidationErrorDetail = {
        field: 'id',
        message: 'Invalid UUID format',
        code: 'invalid_string',
        value: id
      };
      throw new ValidationError('Invalid customer ID format', [detail]);
    }
  }

  async createCustomer(data: CreateCustomerDto): Promise<CustomerAccount> {
    // Validate input
    const validationResult = createCustomerSchema.safeParse(data);
    if (!validationResult.success) {
      throw ValidationError.fromZodError(validationResult.error);
    }

    const validated = validationResult.data;

    // Check email uniqueness
    const existing = await this.repository.findByEmail(validated.email);
    if (existing) {
      throw new ConflictError('Email address already exists');
    }

    // Create customer
    return await this.repository.create(validated);
  }

  async getAllCustomers(): Promise<CustomerAccount[]> {
    return await this.repository.findAll();
  }

  async getCustomerById(id: string): Promise<CustomerAccount> {
    this.validateUuid(id);
    
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new NotFoundError(`Customer with id ${id} not found`);
    }
    return customer;
  }

  async updateCustomer(id: string, data: UpdateCustomerDto): Promise<CustomerAccount> {
    this.validateUuid(id);
    
    // Validate input
    const validationResult = updateCustomerSchema.safeParse(data);
    if (!validationResult.success) {
      throw ValidationError.fromZodError(validationResult.error);
    }

    const validated = validationResult.data;

    // Check if customer exists
    const existingCustomer = await this.repository.findById(id);
    if (!existingCustomer) {
      throw new NotFoundError(`Customer with id ${id} not found`);
    }

    // Check email uniqueness (excluding current customer)
    if (validated.email) {
      const customerWithEmail = await this.repository.findByEmail(validated.email);
      if (customerWithEmail && customerWithEmail.id !== id) {
        throw new ConflictError('Email address already exists');
      }
    }

    // Update customer
    return await this.repository.update(id, validated);
  }

  async deleteCustomer(id: string): Promise<void> {
    this.validateUuid(id);
    
    // Check if customer exists
    const existingCustomer = await this.repository.findById(id);
    if (!existingCustomer) {
      throw new NotFoundError(`Customer with id ${id} not found`);
    }

    // Delete customer
    await this.repository.delete(id);
  }
}

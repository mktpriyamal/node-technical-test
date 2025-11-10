import { CustomerRepository } from '../repositories/customerRepository';
import { CustomerAccount } from '../types/customer';
import { ValidationError, NotFoundError, ConflictError } from '../types/errors';
import { createCustomerSchema, updateCustomerSchema, CreateCustomerDto, UpdateCustomerDto } from './validation';

export class CustomerService {
  constructor(private repository: CustomerRepository) {}

  async createCustomer(data: CreateCustomerDto): Promise<CustomerAccount> {
    // Validate input
    const validationResult = createCustomerSchema.safeParse(data);
    if (!validationResult.success) {
      const errors = validationResult.error.issues.map(e => e.message).join(', ');
      throw new ValidationError(errors);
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
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new NotFoundError(`Customer with id ${id} not found`);
    }
    return customer;
  }

  async updateCustomer(id: string, data: UpdateCustomerDto): Promise<CustomerAccount> {
    // Validate input
    const validationResult = updateCustomerSchema.safeParse(data);
    if (!validationResult.success) {
      const errors = validationResult.error.issues.map(e => e.message).join(', ');
      throw new ValidationError(errors);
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
    // Check if customer exists
    const existingCustomer = await this.repository.findById(id);
    if (!existingCustomer) {
      throw new NotFoundError(`Customer with id ${id} not found`);
    }

    // Delete customer
    await this.repository.delete(id);
  }
}

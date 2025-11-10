import { PrismaClient } from '@prisma/client';
import { CustomerAccount, CreateCustomerData, UpdateCustomerData } from '../types/customer';
import { DatabaseError } from '../types/errors';

export class CustomerRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateCustomerData): Promise<CustomerAccount> {
    try {
      const customer = await this.prisma.customerAccount.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phoneNumber: data.phoneNumber,
          address: data.address,
          city: data.city,
          state: data.state,
          country: data.country,
        },
      });
      return customer;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new DatabaseError(`Failed to create customer: ${errorMessage}`, error);
    }
  }

  async findAll(): Promise<CustomerAccount[]> {
    try {
      const customers = await this.prisma.customerAccount.findMany({
        orderBy: {
          dateCreated: 'desc',
        },
      });
      return customers;
    } catch (error) {
      throw new DatabaseError('Failed to retrieve customers', error);
    }
  }

  async findById(id: string): Promise<CustomerAccount | null> {
    try {
      const customer = await this.prisma.customerAccount.findUnique({
        where: { id },
      });
      return customer;
    } catch (error) {
      throw new DatabaseError(`Failed to find customer with id ${id}`, error);
    }
  }

  async findByEmail(email: string): Promise<CustomerAccount | null> {
    try {
      const customer = await this.prisma.customerAccount.findUnique({
        where: { email },
      });
      return customer;
    } catch (error) {
      throw new DatabaseError(`Failed to find customer with email ${email}`, error);
    }
  }

  async update(id: string, data: UpdateCustomerData): Promise<CustomerAccount> {
    try {
      const customer = await this.prisma.customerAccount.update({
        where: { id },
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phoneNumber: data.phoneNumber,
          address: data.address,
          city: data.city,
          state: data.state,
          country: data.country,
        },
      });
      return customer;
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
        throw new DatabaseError('Customer not found', error);
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new DatabaseError(`Failed to update customer: ${errorMessage}`, error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.prisma.customerAccount.delete({
        where: { id },
      });
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'P2025') {
        throw new DatabaseError('Customer not found', error);
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      throw new DatabaseError(`Failed to delete customer: ${errorMessage}`, error);
    }
  }
}

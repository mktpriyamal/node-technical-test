import { Request, Response, NextFunction } from 'express';
import { CustomerService } from '../../services/customerService';
import { CustomerAccount } from '../../types/customer';

export interface SuccessResponse<T> {
  success: true;
  data: T;
}

export class CustomerController {
  constructor(private service: CustomerService) {}

  createCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const customer = await this.service.createCustomer(req.body);
      res.status(201).json({
        success: true,
        data: customer,
      } as SuccessResponse<CustomerAccount>);
    } catch (error) {
      next(error);
    }
  };

  getAllCustomers = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const customers = await this.service.getAllCustomers();
      res.status(200).json({
        success: true,
        data: customers,
      } as SuccessResponse<CustomerAccount[]>);
    } catch (error) {
      next(error);
    }
  };

  getCustomerById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const customer = await this.service.getCustomerById(id);
      res.status(200).json({
        success: true,
        data: customer,
      } as SuccessResponse<CustomerAccount>);
    } catch (error) {
      next(error);
    }
  };

  updateCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const customer = await this.service.updateCustomer(id, req.body);
      res.status(200).json({
        success: true,
        data: customer,
      } as SuccessResponse<CustomerAccount>);
    } catch (error) {
      next(error);
    }
  };

  deleteCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await this.service.deleteCustomer(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

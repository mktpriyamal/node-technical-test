import { Request, Response, NextFunction } from 'express';
import { CustomerService } from '../../services/customerService';
import { CustomerAccount } from '../../types/customer';

export interface SuccessResponse<T> {
  success: true;
  data: T;
}

/**
 * Ensures consistent null handling in customer responses
 * Converts undefined values to null for API consistency
 */
function normalizeCustomerResponse(customer: any): any {
  return {
    ...customer,
    phoneNumber: customer.phoneNumber ?? null,
    address: customer.address ?? null,
    city: customer.city ?? null,
    state: customer.state ?? null,
    country: customer.country ?? null,
  };
}

export class CustomerController {
  constructor(private service: CustomerService) {}

  /**
   * @swagger
   * /api/customers:
   *   post:
   *     summary: Create a new customer account
   *     description: Creates a new customer account with the provided information. Email must be unique across all customers.
   *     tags: [Customers]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateCustomerData'
   *           examples:
   *             businessCustomer:
   *               summary: Business customer with complete information
   *               value:
   *                 firstName: "Sarah"
   *                 lastName: "Johnson"
   *                 email: "sarah.johnson@techcorp.com"
   *                 phoneNumber: "+1-555-987-6543"
   *                 address: "456 Business Plaza, Suite 200"
   *                 city: "San Francisco"
   *                 state: "CA"
   *                 country: "USA"
   *             internationalCustomer:
   *               summary: International customer
   *               value:
   *                 firstName: "Pierre"
   *                 lastName: "Dubois"
   *                 email: "pierre.dubois@email.fr"
   *                 phoneNumber: "+33-1-23-45-67-89"
   *                 address: "15 Rue de la Paix"
   *                 city: "Paris"
   *                 state: "Île-de-France"
   *                 country: "France"
   *             minimalRequired:
   *               summary: Minimal required data only
   *               value:
   *                 firstName: "Jane"
   *                 lastName: "Smith"
   *                 email: "jane.smith@example.com"
   *             personalCustomer:
   *               summary: Personal customer with partial information
   *               value:
   *                 firstName: "Michael"
   *                 lastName: "Brown"
   *                 email: "michael.brown@gmail.com"
   *                 phoneNumber: "+1-555-777-8888"
   *                 city: "Denver"
   *                 state: "CO"
   *                 country: "USA"
   *     responses:
   *       201:
   *         $ref: '#/components/responses/CustomerCreated'
   *       400:
   *         $ref: '#/components/responses/ValidationError'
   *       409:
   *         $ref: '#/components/responses/ConflictError'
   *       500:
   *         $ref: '#/components/responses/InternalServerError'
   */
  createCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const customer = await this.service.createCustomer(req.body);
      res.status(201).json({
        success: true,
        data: normalizeCustomerResponse(customer),
      } as SuccessResponse<CustomerAccount>);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/customers:
   *   get:
   *     summary: Retrieve all customer accounts
   *     description: Returns a list of all customer accounts in the system. No pagination is implemented in this prototype.
   *     tags: [Customers]
   *     responses:
   *       200:
   *         $ref: '#/components/responses/CustomersList'
   *       500:
   *         $ref: '#/components/responses/InternalServerError'
   */
  getAllCustomers = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const customers = await this.service.getAllCustomers();
      res.status(200).json({
        success: true,
        data: customers.map(normalizeCustomerResponse),
      } as SuccessResponse<CustomerAccount[]>);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/customers/{id}:
   *   get:
   *     summary: Retrieve a specific customer account
   *     description: Returns detailed information for a single customer account identified by UUID.
   *     tags: [Customers]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         description: Unique customer identifier (UUID)
   *         schema:
   *           type: string
   *           format: uuid
   *           example: "123e4567-e89b-12d3-a456-426614174000"
   *     responses:
   *       200:
   *         $ref: '#/components/responses/CustomerRetrieved'
   *       400:
   *         $ref: '#/components/responses/ValidationError'
   *       404:
   *         $ref: '#/components/responses/NotFoundError'
   *       500:
   *         $ref: '#/components/responses/InternalServerError'
   */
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
        data: normalizeCustomerResponse(customer),
      } as SuccessResponse<CustomerAccount>);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/customers/{id}:
   *   put:
   *     summary: Update an existing customer account
   *     description: Updates customer information. All fields are optional - only provided fields will be updated. Email must remain unique if changed.
   *     tags: [Customers]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         description: Unique customer identifier (UUID)
   *         schema:
   *           type: string
   *           format: uuid
   *           example: "123e4567-e89b-12d3-a456-426614174000"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UpdateCustomerData'
   *           examples:
   *             updateContactInfo:
   *               summary: Update contact information only
   *               value:
   *                 phoneNumber: "+1-555-987-6543"
   *                 address: "789 Pine Street, Apt 4B"
   *                 city: "Chicago"
   *                 state: "IL"
   *             updateNameAndEmail:
   *               summary: Update name and email
   *               value:
   *                 firstName: "Jonathan"
   *                 lastName: "Smith-Johnson"
   *                 email: "jonathan.smith-johnson@newcompany.com"
   *             updateSingleField:
   *               summary: Update single field (phone number)
   *               value:
   *                 phoneNumber: "+1-555-999-0000"
   *             updateAddress:
   *               summary: Update complete address
   *               value:
   *                 address: "1234 Corporate Blvd, Floor 15"
   *                 city: "Seattle"
   *                 state: "WA"
   *                 country: "USA"
   *             removeOptionalFields:
   *               summary: Remove optional fields (set to null)
   *               value:
   *                 phoneNumber: null
   *                 address: null
   *                 city: null
   *                 state: null
   *                 country: null
   *     responses:
   *       200:
   *         $ref: '#/components/responses/CustomerUpdated'
   *       400:
   *         $ref: '#/components/responses/ValidationError'
   *       404:
   *         $ref: '#/components/responses/NotFoundError'
   *       409:
   *         $ref: '#/components/responses/ConflictError'
   *       500:
   *         $ref: '#/components/responses/InternalServerError'
   */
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
        data: normalizeCustomerResponse(customer),
      } as SuccessResponse<CustomerAccount>);
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/customers/{id}:
   *   delete:
   *     summary: Delete a customer account
   *     description: Permanently removes a customer account from the system. This action cannot be undone.
   *     tags: [Customers]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         description: Unique customer identifier (UUID)
   *         schema:
   *           type: string
   *           format: uuid
   *           example: "123e4567-e89b-12d3-a456-426614174000"
   *     responses:
   *       204:
   *         description: Customer successfully deleted (no content returned)
   *       400:
   *         $ref: '#/components/responses/ValidationError'
   *       404:
   *         $ref: '#/components/responses/NotFoundError'
   *       500:
   *         $ref: '#/components/responses/InternalServerError'
   */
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

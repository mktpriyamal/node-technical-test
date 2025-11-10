import axios, { AxiosError } from 'axios';
import type {
  CustomerAccount,
  CreateCustomerData,
  UpdateCustomerData,
  ApiResponse,
} from '../types/customer';

// Configure base URL from environment variable with fallback
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Custom error class for API errors
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Error handler to transform API errors into consistent format
function handleApiError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiResponse<never>>;
    
    if (axiosError.response) {
      // Server responded with error status
      const { data, status } = axiosError.response;
      const errorMessage = data?.error?.message || 'An error occurred';
      const errorCode = data?.error?.code || 'UNKNOWN_ERROR';
      const errorDetails = data?.error?.details;
      
      throw new ApiError(errorMessage, status, errorCode, errorDetails);
    } else if (axiosError.request) {
      // Request made but no response received
      throw new ApiError('Network error: Unable to reach the server', undefined, 'NETWORK_ERROR');
    }
  }
  
  // Unknown error type
  throw new ApiError('An unexpected error occurred', undefined, 'UNEXPECTED_ERROR');
}

/**
 * Create a new customer account
 */
export async function createCustomer(data: CreateCustomerData): Promise<CustomerAccount> {
  try {
    const response = await apiClient.post<ApiResponse<CustomerAccount>>('/api/customers', data);
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new ApiError('Invalid response format', response.status, 'INVALID_RESPONSE');
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Get all customer accounts
 */
export async function getAllCustomers(): Promise<CustomerAccount[]> {
  try {
    const response = await apiClient.get<ApiResponse<CustomerAccount[]>>('/api/customers');
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new ApiError('Invalid response format', response.status, 'INVALID_RESPONSE');
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Get a specific customer account by ID
 */
export async function getCustomerById(id: string): Promise<CustomerAccount> {
  try {
    const response = await apiClient.get<ApiResponse<CustomerAccount>>(`/api/customers/${id}`);
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new ApiError('Invalid response format', response.status, 'INVALID_RESPONSE');
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Update an existing customer account
 */
export async function updateCustomer(
  id: string,
  data: UpdateCustomerData
): Promise<CustomerAccount> {
  try {
    const response = await apiClient.put<ApiResponse<CustomerAccount>>(
      `/api/customers/${id}`,
      data
    );
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new ApiError('Invalid response format', response.status, 'INVALID_RESPONSE');
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Delete a customer account
 */
export async function deleteCustomer(id: string): Promise<void> {
  try {
    await apiClient.delete(`/api/customers/${id}`);
  } catch (error) {
    return handleApiError(error);
  }
}

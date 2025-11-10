import React, { useState, useEffect } from 'react';
import { CustomerAccount, CreateCustomerData } from '../types/customer';
import {
  getAllCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  ApiError,
} from '../services/customerApi';
import {
  CustomerTable,
  SaveCustomerModal,
  DeleteConfirmModal,
} from '../components/customer';
import { Button, LoadingSpinner, ErrorMessage } from '../components/ui';

export const CustomerListPage: React.FC = () => {
  // State management for customers array, loading, and error states
  const [customers, setCustomers] = useState<CustomerAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [saveModalMode, setSaveModalMode] = useState<'create' | 'edit'>('create');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerAccount | undefined>(undefined);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerAccount | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch all customers on component mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAllCustomers();
      setCustomers(data);
    } catch (err) {
      const errorMessage = err instanceof ApiError
        ? err.message
        : 'Failed to load customers. Please try again.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle opening SaveCustomerModal in create mode
  const handleAddNew = () => {
    setSaveModalMode('create');
    setSelectedCustomer(undefined);
    setIsSaveModalOpen(true);
  };

  // Handle opening SaveCustomerModal in edit mode with selected customer data
  const handleEdit = (customer: CustomerAccount) => {
    setSaveModalMode('edit');
    setSelectedCustomer(customer);
    setIsSaveModalOpen(true);
  };

  // Handle opening DeleteConfirmModal
  const handleDelete = (customer: CustomerAccount) => {
    setCustomerToDelete(customer);
    setIsDeleteModalOpen(true);
  };

  // Handle save (create or update)
  const handleSave = async (data: CreateCustomerData) => {
    if (saveModalMode === 'create') {
      await createCustomer(data);
    } else if (selectedCustomer) {
      await updateCustomer(selectedCustomer.id, data);
    }
    // Refresh customer list after successful create or update
    await fetchCustomers();
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    if (!customerToDelete) return;

    try {
      setIsDeleting(true);
      await deleteCustomer(customerToDelete.id);
      // Refresh customer list after successful delete
      await fetchCustomers();
      setIsDeleteModalOpen(false);
      setCustomerToDelete(null);
    } catch (err) {
      const errorMessage = err instanceof ApiError
        ? err.message
        : 'Failed to delete customer. Please try again.';
      setError(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
    setCustomerToDelete(null);
  };

  const handleSaveModalClose = () => {
    setIsSaveModalOpen(false);
    setSelectedCustomer(undefined);
  };

  // Display LoadingSpinner while fetching data
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customer Management</h1>
          <p className="mt-2 text-gray-600">
            Manage your customer accounts and information
          </p>
        </div>
        {/* Add "Add New Customer" button that opens SaveCustomerModal in create mode */}
        <Button onClick={handleAddNew}>
          Add New Customer
        </Button>
      </div>

      {/* Display ErrorMessage if fetch fails */}
      {error && (
        <ErrorMessage message={error} className="mb-6" />
      )}

      {/* Render CustomerTable with fetched customers */}
      <CustomerTable
        customers={customers}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* SaveCustomerModal for create/edit */}
      <SaveCustomerModal
        isOpen={isSaveModalOpen}
        mode={saveModalMode}
        customer={selectedCustomer}
        onSave={handleSave}
        onClose={handleSaveModalClose}
      />

      {/* DeleteConfirmModal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        customer={customerToDelete}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isDeleting={isDeleting}
      />
    </div>
  );
};

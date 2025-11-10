import React from 'react';
import { Modal } from '../ui';
import { CustomerForm } from './CustomerForm';
import { CustomerAccount, CreateCustomerData } from '../../types/customer';

interface SaveCustomerModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  customer?: CustomerAccount;
  onSave: (data: CreateCustomerData) => Promise<void>;
  onClose: () => void;
}

export const SaveCustomerModal: React.FC<SaveCustomerModalProps> = ({
  isOpen,
  mode,
  customer,
  onSave,
  onClose,
}) => {
  const handleSubmit = async (data: CreateCustomerData) => {
    await onSave(data);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'create' ? 'Create New Customer' : 'Edit Customer'}
    >
      <CustomerForm
        mode={mode}
        initialData={customer}
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  );
};

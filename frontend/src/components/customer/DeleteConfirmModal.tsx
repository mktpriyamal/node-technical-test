import React from 'react';
import { Modal, Button } from '../ui';
import { CustomerAccount } from '../../types/customer';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  customer: CustomerAccount | null;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting?: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  customer,
  onConfirm,
  onCancel,
  isDeleting = false,
}) => {
  if (!customer) return null;

  return (
    <Modal isOpen={isOpen} onClose={onCancel} title="Confirm Deletion">
      <div className="space-y-4">
        <p className="text-gray-700">
          Are you sure you want to delete the customer account for{' '}
          <span className="font-semibold">
            {customer.firstName} {customer.lastName}
          </span>
          ?
        </p>
        <p className="text-sm text-gray-600">
          Email: <span className="font-medium">{customer.email}</span>
        </p>
        <p className="text-sm text-red-600 font-medium">
          This action cannot be undone.
        </p>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Customer'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

import React from 'react';
import { CustomerAccount } from '../../types/customer';
import { Button } from '../ui';

interface CustomerTableRowProps {
  customer: CustomerAccount;
  onEdit: (customer: CustomerAccount) => void;
  onDelete: (customer: CustomerAccount) => void;
}

export const CustomerTableRow: React.FC<CustomerTableRowProps> = ({
  customer,
  onEdit,
  onDelete,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {customer.firstName} {customer.lastName}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {customer.email}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {customer.phoneNumber || '-'}
      </td>
      <td className="px-6 py-4 text-sm text-gray-600">
        {customer.city && customer.state
          ? `${customer.city}, ${customer.state}`
          : customer.city || customer.state || '-'}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
        {formatDate(customer.dateCreated)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-right space-x-2">
        <Button
          variant="secondary"
          onClick={() => onEdit(customer)}
          className="text-sm px-3 py-1"
        >
          Edit
        </Button>
        <Button
          variant="danger"
          onClick={() => onDelete(customer)}
          className="text-sm px-3 py-1"
        >
          Delete
        </Button>
      </td>
    </tr>
  );
};

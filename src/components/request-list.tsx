import type { ServiceRequest, ServiceRequestInput } from '@/lib/types';
import { RequestCard } from './request-card';

interface RequestListProps {
  requests: ServiceRequest[];
  onEdit: (request: ServiceRequest) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, data: Partial<ServiceRequestInput>) => void;
}

export function RequestList({ requests, onEdit, onDelete, onStatusChange }: RequestListProps) {
  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <RequestCard
          key={request.id}
          request={request}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
}

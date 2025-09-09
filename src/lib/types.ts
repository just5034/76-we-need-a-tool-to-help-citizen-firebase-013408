export type RequestStatus = 'Submitted' | 'In Progress' | 'Resolved';

export const STATUSES: Readonly<RequestStatus[]> = ['Submitted', 'In Progress', 'Resolved'];

export type ServiceRequest = {
  id: string;
  date: string; // ISO string
  description: string;
  summary: string;
  department: string;
  status: RequestStatus;
};

export type ServiceRequestInput = Omit<ServiceRequest, 'id'>;

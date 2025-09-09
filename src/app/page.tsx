'use client';

import { useState, useMemo } from 'react';
import type { ServiceRequest, RequestStatus, ServiceRequestInput } from '@/lib/types';
import { useCivicRequests } from '@/hooks/use-civic-requests';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RequestFormDialog } from '@/components/request-form-dialog';
import { RequestList } from '@/components/request-list';
import { Plus, ListFilter, ArrowUpDown, Flag } from 'lucide-react';

export default function Home() {
  const { requests, addRequest, updateRequest, deleteRequest, isLoaded } = useCivicRequests();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<ServiceRequest | undefined>(undefined);
  const [filter, setFilter] = useState('');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'status'>('date-desc');

  const openNewRequestForm = () => {
    setEditingRequest(undefined);
    setIsFormOpen(true);
  };

  const openEditRequestForm = (request: ServiceRequest) => {
    setEditingRequest(request);
    setIsFormOpen(true);
  };
  
  const processedRequests = useMemo(() => {
    if (!isLoaded) return [];

    let filtered = requests.filter(
      (req) =>
        req.description.toLowerCase().includes(filter.toLowerCase()) ||
        req.department.toLowerCase().includes(filter.toLowerCase()) ||
        req.summary.toLowerCase().includes(filter.toLowerCase())
    );

    switch (sortBy) {
      case 'date-asc':
        filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      case 'status':
        const statusOrder: Record<RequestStatus, number> = {
          'Submitted': 1,
          'In Progress': 2,
          'Resolved': 3,
        };
        filtered.sort((a, b) => statusOrder[a.status] - statusOrder[b.status] || new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
      case 'date-desc':
      default:
        filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
    }
    return filtered;
  }, [requests, filter, sortBy, isLoaded]);

  const handleFormSubmit = async (data: ServiceRequestInput) => {
    if (editingRequest) {
      await updateRequest(editingRequest.id, data);
    } else {
      await addRequest(data);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary font-headline">CivicLog</h1>
          <Button onClick={openNewRequestForm}>
            <Plus className="mr-2 h-4 w-4" /> New Request
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <ListFilter className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Filter by keyword..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-5 w-5 text-muted-foreground shrink-0" />
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date-desc">Newest First</SelectItem>
                <SelectItem value="date-asc">Oldest First</SelectItem>
                <SelectItem value="status">By Status</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        {isLoaded && processedRequests.length > 0 && (
          <RequestList
              requests={processedRequests}
              onEdit={openEditRequestForm}
              onDelete={deleteRequest}
              onStatusChange={(id, data) => updateRequest(id, data)}
          />
        )}

        {isLoaded && processedRequests.length === 0 && (
          <div className="text-center py-16 px-4 border-2 border-dashed rounded-lg mt-8">
            <Flag className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No requests found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {filter ? "No requests match your filter." : "Get started by logging a new service request."}
            </p>
            <Button className="mt-6" onClick={openNewRequestForm}>
              <Plus className="mr-2 h-4 w-4" /> Log First Request
            </Button>
          </div>
        )}
      </main>

      <RequestFormDialog
        key={editingRequest?.id || 'new'}
        isOpen={isFormOpen}
        setIsOpen={setIsFormOpen}
        onSubmit={handleFormSubmit}
        initialData={editingRequest}
      />
    </div>
  );
}

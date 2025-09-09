'use client';

import { useState } from 'react';
import type { ServiceRequest, RequestStatus, ServiceRequestInput } from '@/lib/types';
import { STATUSES } from '@/lib/types';
import { format } from 'date-fns';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

import { Calendar, MoreVertical, Edit, Trash2, CircleDotDashed, Loader2, CircleCheck } from 'lucide-react';

interface RequestCardProps {
  request: ServiceRequest;
  onEdit: (request: ServiceRequest) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, data: Partial<ServiceRequestInput>) => void;
}

const statusConfig: Record<RequestStatus, { icon: React.ReactNode }> = {
    'Submitted': { icon: <CircleDotDashed className="h-4 w-4 text-blue-500" /> },
    'In Progress': { icon: <Loader2 className="h-4 w-4 animate-spin text-amber-500" /> },
    'Resolved': { icon: <CircleCheck className="h-4 w-4 text-green-500" /> },
};

export function RequestCard({ request, onEdit, onDelete, onStatusChange }: RequestCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const handleStatusChange = (newStatus: RequestStatus) => {
    onStatusChange(request.id, { status: newStatus });
  };

  return (
    <>
      <Card className="hover:shadow-md transition-shadow duration-200">
        <CardHeader>
          <div className="flex justify-between items-start gap-4">
            <div className="flex-grow">
              <CardTitle className="font-headline text-lg leading-tight">{request.summary || 'Service Request'}</CardTitle>
              <CardDescription className="flex items-center flex-wrap gap-x-2 pt-2">
                <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />
                {format(new Date(request.date), 'PPP')}</span>
                <span className="hidden sm:inline text-muted-foreground">&bull;</span>
                <span className="font-medium text-foreground">{request.department}</span>
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
                 <Select value={request.status} onValueChange={handleStatusChange}>
                    <SelectTrigger className="w-auto sm:w-[150px] text-sm h-9">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {STATUSES.map(status => (
                            <SelectItem key={status} value={status}>
                                <div className="flex items-center gap-2">
                                    {statusConfig[status].icon}
                                    <span>{status}</span>
                                </div>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9">
                      <MoreVertical className="h-4 w-4" />
                      <span className="sr-only">More options</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => onEdit(request)}>
                      <Edit className="mr-2 h-4 w-4" />
                      <span>Edit Details</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setIsDeleteDialogOpen(true)} className="text-destructive focus:text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        {request.description && (
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{request.description}</p>
          </CardContent>
        )}
      </Card>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this service request from your log.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => onDelete(request.id)} variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

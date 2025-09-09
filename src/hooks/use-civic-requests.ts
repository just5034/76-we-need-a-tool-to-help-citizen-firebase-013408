'use client';

import { useState, useEffect, useCallback } from 'react';
import type { ServiceRequest, ServiceRequestInput } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const STORAGE_KEY = 'civic-log-requests';

export function useCivicRequests() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedRequests = localStorage.getItem(STORAGE_KEY);
      if (storedRequests) {
        setRequests(JSON.parse(storedRequests));
      }
    } catch (error) {
      console.error('Failed to load requests from local storage:', error);
      toast({
        title: "Error",
        description: "Could not load your saved requests.",
        variant: "destructive",
      });
    } finally {
      setIsLoaded(true);
    }
  }, [toast]);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
      } catch (error) {
        console.error('Failed to save requests to local storage:', error);
        toast({
          title: "Error",
          description: "Could not save your changes. Your data may not be persisted.",
          variant: "destructive",
        });
      }
    }
  }, [requests, isLoaded, toast]);
  
  const addRequest = useCallback(async (newRequestData: ServiceRequestInput) => {
    const newRequest: ServiceRequest = {
      ...newRequestData,
      id: crypto.randomUUID(),
    };
    setRequests(prev => [newRequest, ...prev]);
    toast({
      title: "Request Logged",
      description: "Your new service request has been saved.",
    });
  }, [toast]);

  const updateRequest = useCallback(async (id: string, updatedData: Partial<ServiceRequestInput>) => {
    setRequests(prev => prev.map(req => req.id === id ? { ...req, ...updatedData } : req));
    toast({
      title: "Request Updated",
      description: "Your service request has been updated.",
    });
  }, [toast]);

  const deleteRequest = useCallback(async (id: string) => {
    setRequests(prev => prev.filter(req => req.id !== id));
    toast({
      title: "Request Deleted",
      description: "The service request has been removed.",
    });
  }, [toast]);

  return { requests, addRequest, updateRequest, deleteRequest, isLoaded };
}

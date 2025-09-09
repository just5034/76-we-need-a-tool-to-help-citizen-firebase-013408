'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { summarizeIssueDescription } from '@/ai/flows/summarize-issue-description';
import type { ServiceRequest, ServiceRequestInput, RequestStatus } from '@/lib/types';
import { STATUSES } from '@/lib/types';

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  date: z.date({ required_error: "A date is required." }),
  department: z.string().min(1, "Department is required."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  summary: z.string().optional(),
  status: z.enum(STATUSES as [string, ...string[]], { required_error: "Status is required." }),
});

type RequestFormValues = z.infer<typeof formSchema>;

interface RequestFormDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onSubmit: (data: ServiceRequestInput) => Promise<void>;
  initialData?: ServiceRequest;
}

export function RequestFormDialog({ isOpen, setIsOpen, onSubmit, initialData }: RequestFormDialogProps) {
  const { toast } = useToast();
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  const form = useForm<RequestFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: '',
      department: '',
      summary: '',
      status: 'Submitted',
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        form.reset({
          date: new Date(initialData.date),
          department: initialData.department,
          description: initialData.description,
          summary: initialData.summary,
          status: initialData.status,
        });
      } else {
        form.reset({
          date: new Date(),
          department: '',
          description: '',
          summary: '',
          status: 'Submitted',
        });
      }
    }
  }, [initialData, form, isOpen]);

  const handleGenerateSummary = async () => {
    const description = form.getValues('description');
    if (description.length < 10) {
      toast({
        title: "Description too short",
        description: "Please provide a more detailed description to generate a summary.",
        variant: "destructive",
      });
      return;
    }
    setIsSummarizing(true);
    try {
      const result = await summarizeIssueDescription({ description });
      form.setValue('summary', result.summary, { shouldValidate: true });
      toast({ title: "Summary generated", description: "AI summary has been added." });
    } catch (error) {
      console.error("Failed to generate summary:", error);
      toast({
        title: "Summary Failed",
        description: "Could not generate summary. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  const processSubmit = async (values: RequestFormValues) => {
    await onSubmit({
      ...values,
      date: values.date.toISOString(),
      summary: values.summary || '',
    });
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit' : 'Log New'} Service Request</DialogTitle>
          <DialogDescription>
            Fill in the details of your service request. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(processSubmit)} className="space-y-4 pr-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Request</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Public Works" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the issue in detail. e.g., 'Large pothole at the corner of Main St and 1st Ave.'"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-4">
                    <FormLabel>AI Summary</FormLabel>
                    <Button type="button" variant="outline" size="sm" onClick={handleGenerateSummary} disabled={isSummarizing}>
                      {isSummarizing ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="mr-2 h-4 w-4 text-primary" />
                      )}
                      Generate
                    </Button>
                  </div>
                  <FormControl>
                    <Textarea readOnly className="bg-muted/50" placeholder="Click 'Generate' to create an AI summary." {...field} rows={2}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATUSES.map(status => (
                        <SelectItem key={status} value={status}>{status}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Request
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

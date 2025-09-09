// Summarize an issue description provided by the user.
//
// - summarizeIssueDescription - A function that generates a short summary of an issue description.
// - SummarizeIssueDescriptionInput - The input type for the summarizeIssueDescription function.
// - SummarizeIssueDescriptionOutput - The return type for the summarizeIssueDescription function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeIssueDescriptionInputSchema = z.object({
  description: z.string().describe('The description of the issue.'),
});
export type SummarizeIssueDescriptionInput = z.infer<typeof SummarizeIssueDescriptionInputSchema>;

const SummarizeIssueDescriptionOutputSchema = z.object({
  summary: z.string().describe('A short summary of the issue.'),
});
export type SummarizeIssueDescriptionOutput = z.infer<typeof SummarizeIssueDescriptionOutputSchema>;

export async function summarizeIssueDescription(input: SummarizeIssueDescriptionInput): Promise<SummarizeIssueDescriptionOutput> {
  return summarizeIssueDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeIssueDescriptionPrompt',
  input: {schema: SummarizeIssueDescriptionInputSchema},
  output: {schema: SummarizeIssueDescriptionOutputSchema},
  prompt: `Summarize the following issue description in one short sentence:\n\n{{{description}}}`,
});

const summarizeIssueDescriptionFlow = ai.defineFlow(
  {
    name: 'summarizeIssueDescriptionFlow',
    inputSchema: SummarizeIssueDescriptionInputSchema,
    outputSchema: SummarizeIssueDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

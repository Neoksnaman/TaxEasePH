'use server';

/**
 * @fileOverview An AI agent that provides personalized tax optimization tips.
 *
 * - getTaxOptimizationTips - A function that returns tax optimization tips.
 * - TaxOptimizationTipsInput - The input type for the getTaxOptimizationTips function.
 * - TaxOptimizationTipsOutput - The return type for the getTaxOptimizationTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TaxOptimizationTipsInputSchema = z.object({
  income: z.number().describe('The user`s annual income.'),
  deductions: z
    .number()
    .describe('The total amount of deductions the user is eligible for.'),
  otherRelevantInfo: z
    .string()
    .describe('Any other relevant financial information from the user.'),
});
export type TaxOptimizationTipsInput = z.infer<typeof TaxOptimizationTipsInputSchema>;

const TaxOptimizationTipsOutputSchema = z.object({
  tips: z
    .string()
    .describe(
      'Personalized tips and recommendations for tax optimization based on the user`s financial situation and the latest tax laws.'
    ),
});
export type TaxOptimizationTipsOutput = z.infer<typeof TaxOptimizationTipsOutputSchema>;

export async function getTaxOptimizationTips(input: TaxOptimizationTipsInput): Promise<TaxOptimizationTipsOutput> {
  return taxOptimizationTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'taxOptimizationTipsPrompt',
  input: {schema: TaxOptimizationTipsInputSchema},
  output: {schema: TaxOptimizationTipsOutputSchema},
  prompt: `You are an expert tax consultant specializing in Philippine tax laws. Provide personalized tax optimization tips based on the user's financial situation and the latest regulations from the Bureau of Internal Revenue (BIR) in the Philippines.

  Annual Income: {{{income}}}
  Total Annual Deductions: {{{deductions}}}
  Other Relevant Info: {{{otherRelevantInfo}}}

  Provide specific, actionable tips relevant to the Philippine context that the user can follow to legally reduce their tax liability.`,
});

const taxOptimizationTipsFlow = ai.defineFlow(
  {
    name: 'taxOptimizationTipsFlow',
    inputSchema: TaxOptimizationTipsInputSchema,
    outputSchema: TaxOptimizationTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

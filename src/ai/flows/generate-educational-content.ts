'use server';

/**
 * @fileOverview Flow for generating educational content about waste management.
 *
 * - generateEducationalContent - A function that generates short summaries about waste types or recycling processes.
 * - GenerateEducationalContentInput - The input type for the generateEducationalContent function.
 * - GenerateEducationalContentOutput - The return type for the generateEducationalContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEducationalContentInputSchema = z.object({
  topic: z.string().describe('The topic to generate educational content about, e.g., plastic recycling, composting.'),
});

export type GenerateEducationalContentInput = z.infer<typeof GenerateEducationalContentInputSchema>;

const GenerateEducationalContentOutputSchema = z.object({
  summary: z.string().describe('A short, informative summary about the specified waste type or recycling process.'),
  progress: z.string().describe('One-sentence summary of what was generated.'),
});

export type GenerateEducationalContentOutput = z.infer<typeof GenerateEducationalContentOutputSchema>;

export async function generateEducationalContent(
  input: GenerateEducationalContentInput
): Promise<GenerateEducationalContentOutput> {
  return generateEducationalContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEducationalContentPrompt',
  input: {schema: GenerateEducationalContentInputSchema},
  output: {schema: GenerateEducationalContentOutputSchema},
  prompt: `You are an expert in waste management and recycling.

  Generate a short, informative summary about the following topic:

  Topic: {{{topic}}}
  `,
});

const generateEducationalContentFlow = ai.defineFlow(
  {
    name: 'generateEducationalContentFlow',
    inputSchema: GenerateEducationalContentInputSchema,
    outputSchema: GenerateEducationalContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      ...output!,
      progress: `Generated a summary about ${input.topic}.`,
    };
  }
);

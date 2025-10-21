// src/ai/flows/suggest-waste-disposal-tips.ts
'use server';

/**
 * @fileOverview Suggests waste disposal tips based on the scanned item's identified material.
 *
 * - suggestWasteDisposalTips - A function that takes an item description or image and suggests disposal methods.
 * - SuggestWasteDisposalTipsInput - The input type for the suggestWasteDisposalTips function.
 * - SuggestWasteDisposalTipsOutput - The return type for the suggestWasteDisposalTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestWasteDisposalTipsInputSchema = z.object({
  itemDescription: z.string().describe('A description of the item to be disposed of. This could be a product name, a material type, or a barcode number.'),
  imageUri: z
    .string()
    .optional()
    .describe(
      "An optional photo of the item, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SuggestWasteDisposalTipsInput = z.infer<typeof SuggestWasteDisposalTipsInputSchema>;

const SuggestWasteDisposalTipsOutputSchema = z.object({
  suggestedDisposalMethods: z
    .array(z.string())
    .describe('A list of suggested disposal methods based on the identified materials.'),
});
export type SuggestWasteDisposalTipsOutput = z.infer<typeof SuggestWasteDisposalTipsOutputSchema>;

export async function suggestWasteDisposalTips(input: SuggestWasteDisposalTipsInput): Promise<SuggestWasteDisposalTipsOutput> {
  return suggestWasteDisposalTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestWasteDisposalTipsPrompt',
  input: {schema: SuggestWasteDisposalTipsInputSchema},
  output: {schema: SuggestWasteDisposalTipsOutputSchema},
  prompt: `You are a waste management expert. Based on the following item description, which may be a product name, a material, or a barcode, identify the item and suggest possible disposal methods or categories.

If the description is a barcode, identify the product it belongs to and then provide disposal guidance.

Item Description: {{{itemDescription}}}
{{~#if imageUri}}
Image: {{media url=imageUri}}
{{~/if}}

Provide a list of suggested disposal methods or categories based on the identified materials. If you cannot determine the item, provide a generic message asking for more information.
`,
});

const suggestWasteDisposalTipsFlow = ai.defineFlow(
  {
    name: 'suggestWasteDisposalTipsFlow',
    inputSchema: SuggestWasteDisposalTipsInputSchema,
    outputSchema: SuggestWasteDisposalTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

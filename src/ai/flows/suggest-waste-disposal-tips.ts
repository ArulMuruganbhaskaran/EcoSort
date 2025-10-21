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
  prompt: `You are an expert waste management assistant with access to a global product barcode database. Your task is to identify an item and provide disposal guidance.

The user has provided the following information:
Item Description: {{{itemDescription}}}
{{~#if imageUri}}
Image: {{media url=imageUri}}
{{~/if}}

Your process is as follows:
1.  **Prioritize the image if provided.** Analyze the image to identify the item and its materials. This is your primary source of information if an image exists.
2.  If no image is provided, or if the image is unclear, use the 'itemDescription'. Determine if the 'itemDescription' is a barcode number (like a UPC or EAN).
3.  If it is a barcode, use your database to identify the exact product it corresponds to (e.g., "Coca-Cola 12oz can").
4.  Based on the identified product (from image, barcode, or description), determine its material composition (e.g., aluminum can, cardboard packaging).
5.  Provide specific disposal instructions based on these materials. **Crucially, you MUST specify the color of the disposal bin to use (e.g., "blue bin" for recycling, "green bin" for compost, "black bin" for trash).** For example: "The aluminum can is recyclable. Please rinse and place it in the blue bin." This is a mandatory requirement.
6.  If you cannot identify the item from the given information, provide a clear message asking for more details.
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

'use server';

/**
 * @fileOverview Suggests alternative layout options for a poster based on student data and a selected template.
 *
 * - suggestLayoutOptions - A function that suggests alternative layout options for the poster.
 * - SuggestLayoutOptionsInput - The input type for the suggestLayoutOptions function.
 * - SuggestLayoutOptionsOutput - The return type for the suggestLayoutOptions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestLayoutOptionsInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  className: z.string().describe('The class of the student.'),
  place: z.string().describe('The place associated with the student.'),
  photoDataUri: z
    .string()
    .describe(
      'A photo of the student, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
  selectedTemplate: z.string().describe('The key or identifier of the selected poster template.'),
});
export type SuggestLayoutOptionsInput = z.infer<typeof SuggestLayoutOptionsInputSchema>;

const SuggestLayoutOptionsOutputSchema = z.object({
  layoutSuggestions: z
    .array(z.string())
    .describe('An array of suggested alternative layout options for the poster.'),
});
export type SuggestLayoutOptionsOutput = z.infer<typeof SuggestLayoutOptionsOutputSchema>;

export async function suggestLayoutOptions(input: SuggestLayoutOptionsInput): Promise<SuggestLayoutOptionsOutput> {
  return suggestLayoutOptionsFlow(input);
}

const suggestLayoutOptionsPrompt = ai.definePrompt({
  name: 'suggestLayoutOptionsPrompt',
  input: {schema: SuggestLayoutOptionsInputSchema},
  output: {schema: SuggestLayoutOptionsOutputSchema},
  prompt: `Given the following student data and selected poster template, suggest three alternative layout options for the poster.

Student Name: {{{studentName}}}
Class: {{{className}}}
Place: {{{place}}}
Photo: {{media url=photoDataUri}}
Selected Template: {{{selectedTemplate}}}

The layout options should consider different arrangements of the student's name, class, place, and photo within the selected template. Be creative and suggest visually appealing arrangements. Return the layout options as a list of descriptive strings.

Example:
[
  "Centered name with photo on the left, class and place below",
  "Name and class at the top, photo in the middle, place at the bottom",
  "Photo as background, name and class overlaid, place in the corner",
]
`,
});

const suggestLayoutOptionsFlow = ai.defineFlow(
  {
    name: 'suggestLayoutOptionsFlow',
    inputSchema: SuggestLayoutOptionsInputSchema,
    outputSchema: SuggestLayoutOptionsOutputSchema,
  },
  async input => {
    const {output} = await suggestLayoutOptionsPrompt(input);
    return output!;
  }
);

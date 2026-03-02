'use server';
/**
 * @fileOverview This file implements a Genkit flow for classifying civic issues
 * from an uploaded photo and description, identifying the issue type and ward number.
 *
 * - aiIssueClassification - A function that handles the civic issue classification process.
 * - IssueClassificationInput - The input type for the aiIssueClassification function.
 * - IssueClassificationOutput - The return type for the aiIssueClassification function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IssueClassificationInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a civic issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  locationDescription: z
    .string()
    .optional()
    .describe(
      'An optional description of the location or any additional context that might help identify the ward number.'
    ),
});
export type IssueClassificationInput = z.infer<typeof IssueClassificationInputSchema>;

const IssueClassificationOutputSchema = z.object({
  issueType: z
    .enum([
      'garbage',
      'pothole',
      'drainage problem',
      'illegal hoarding',
      'stray animals',
      'damaged public property',
      'other',
    ])
    .describe('The classified type of the civic issue.'),
  wardNumber: z
    .string()
    .nullable()
    .describe(
      'The identified ward number from Madurai. Can be null if not identifiable from the input.'
    ),
  confidenceScore: z
    .number()
    .min(0)
    .max(1)
    .describe(
      'A score from 0 to 1 indicating the model\'s confidence in the classification.'
    ),
  summary: z.string().describe('A brief summary of the identified civic issue.'),
});
export type IssueClassificationOutput = z.infer<typeof IssueClassificationOutputSchema>;

export async function aiIssueClassification(
  input: IssueClassificationInput
): Promise<IssueClassificationOutput> {
  return aiIssueClassificationFlow(input);
}

const classifyIssuePrompt = ai.definePrompt({
  name: 'classifyIssuePrompt',
  input: { schema: IssueClassificationInputSchema },
  output: { schema: IssueClassificationOutputSchema },
  prompt: `You are an AI assistant specialized in classifying civic issues in Madurai.

You will analyze the provided image and description to identify the type of civic issue and, if possible, the ward number.

Use the following possible issue types: 'garbage', 'pothole', 'drainage problem', 'illegal hoarding', 'stray animals', 'damaged public property', 'other'.
If the ward number cannot be determined, set 'wardNumber' to null.
Provide a confidence score between 0 (very low confidence) and 1 (very high confidence) for your classification.

Image: {{media url=photoDataUri}}
Description: {{{locationDescription}}}

Your response MUST be a JSON object conforming to the IssueClassificationOutputSchema.`,
});

const aiIssueClassificationFlow = ai.defineFlow(
  {
    name: 'aiIssueClassificationFlow',
    inputSchema: IssueClassificationInputSchema,
    outputSchema: IssueClassificationOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image',
      prompt: classifyIssuePrompt(input),
      config: {
        responseModalities: ['TEXT'],
      },
    });
    return output!;
  }
);

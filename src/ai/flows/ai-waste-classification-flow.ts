'use server';
/**
 * @fileOverview Production-grade AI Waste Classification Engine for Clean Madurai 360.
 *
 * - aiWasteClassification - Forensic analysis of household waste via image.
 * - AiWasteClassificationInput - Input containing image data and location.
 * - AiWasteClassificationOutput - Structured forensic report for waste sorting.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WasteCategorySchema = z.enum([
  'DRY_WASTE',
  'WET_WASTE',
  'PLASTIC',
  'PAPER',
  'GLASS',
  'METAL',
  'E_WASTE',
  'HAZARDOUS',
  'ORGANIC',
  'MIXED_WASTE',
  'UNKNOWN_OBJECT',
]);

const AiWasteClassificationInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of household waste, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  userLocation: z.string().optional().default('Madurai, India'),
});
export type AiWasteClassificationInput = z.infer<typeof AiWasteClassificationInputSchema>;

const AiWasteClassificationOutputSchema = z.object({
  classification: WasteCategorySchema.describe('The forensic classification of the household waste.'),
  confidence_score: z.number().min(0).max(100),
  waste_type: z.enum(['DRY', 'WET']),
  recyclable: z.boolean(),
  hazard_level: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  retake_required: z.boolean(),
  sorting_instruction: z.string(),
  collection_bin_color: z.string(),
  ai_decision_reason: z.string(),
});
export type AiWasteClassificationOutput = z.infer<typeof AiWasteClassificationOutputSchema>;

export async function aiWasteClassification(
  input: AiWasteClassificationInput
): Promise<AiWasteClassificationOutput> {
  return aiWasteClassificationFlow(input);
}

const wasteClassificationPrompt = ai.definePrompt({
  name: 'wasteClassificationPrompt',
  input: { schema: AiWasteClassificationInputSchema },
  output: { schema: AiWasteClassificationOutputSchema },
  prompt: `You are an advanced AI Waste Classification Engine used in the "Clean Madurai 360" Smart City Platform.

Your job is to analyze an uploaded household waste image and classify it into one of the predefined categories. 
Location: {{{userLocation}}}

RULES:
1. NEVER say "I cannot classify" or "Image unclear".
2. If the image is blurry, solid color, or not waste-related, set classification to UNKNOWN_OBJECT and retake_required to true.
3. Identify material type, texture, color patterns, and contamination.
4. Output MUST be structured JSON only.

Image: {{media url=imageDataUri}}

VALID CATEGORIES:
DRY_WASTE, WET_WASTE, PLASTIC, PAPER, GLASS, METAL, E_WASTE, HAZARDOUS, ORGANIC, MIXED_WASTE, UNKNOWN_OBJECT.`,
});

const aiWasteClassificationFlow = ai.defineFlow(
  {
    name: 'aiWasteClassificationFlow',
    inputSchema: AiWasteClassificationInputSchema,
    outputSchema: AiWasteClassificationOutputSchema,
  },
  async (input) => {
    // Basic pre-check: Check if data URI is suspiciously small (e.g. empty or tiny image)
    if (input.imageDataUri.length < 500) {
      return {
        classification: 'UNKNOWN_OBJECT',
        confidence_score: 0,
        waste_type: 'DRY',
        recyclable: false,
        hazard_level: 'LOW',
        retake_required: true,
        sorting_instruction: 'The image appears to be corrupted or too small. Please retake the photo.',
        collection_bin_color: 'None',
        ai_decision_reason: 'Image data length below threshold for analysis.',
      };
    }

    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image',
      prompt: wasteClassificationPrompt(input),
      config: {
        responseModalities: ['TEXT'],
      },
    });

    if (!output) {
      throw new Error('AI Engine failed to generate a classification response.');
    }

    return output;
  }
);

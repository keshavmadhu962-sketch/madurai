'use server';
/**
 * @fileOverview Smart Civic Complaint – AI Image Authenticity Validator.
 *
 * - aiImageAuthenticityValidator - Forensic analysis of uploaded complaint images.
 * - ImageAuthenticityInput - Data URI and metadata for validation.
 * - ImageAuthenticityOutput - Forensic report and acceptance status.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ImageAuthenticityInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of a civic issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  geoLocation: z.object({
    lat: z.number().optional(),
    lng: z.number().optional(),
  }).optional(),
  timestamp: z.string().optional(),
  deviceMetadata: z.string().optional(),
  userId: z.string().optional(),
});
export type ImageAuthenticityInput = z.infer<typeof ImageAuthenticityInputSchema>;

const ImageAuthenticityOutputSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED']),
  confidence_score: z.number().min(0).max(100),
  fraud_type: z.enum(['NONE', 'FAKE_AI_GENERATED', 'MANIPULATED_IMAGE', 'REUSED_IMAGE', 'LOCATION_MISMATCH']),
  reason: z.string(),
  risk_level: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  allow_complaint_submission: z.boolean(),
});
export type ImageAuthenticityOutput = z.infer<typeof ImageAuthenticityOutputSchema>;

export async function aiImageAuthenticityValidator(
  input: ImageAuthenticityInput
): Promise<ImageAuthenticityOutput> {
  return aiImageAuthenticityValidatorFlow(input);
}

const validationPrompt = ai.definePrompt({
  name: 'aiImageAuthenticityValidatorPrompt',
  input: { schema: ImageAuthenticityInputSchema },
  output: { schema: ImageAuthenticityOutputSchema },
  prompt: `You are an advanced AI forensic image analyst working for a Government Smart City platform.
Your job is to determine whether a submitted complaint image is REAL (captured live from camera in civic environment) or FAKE (AI-generated, edited, reused, or manipulated).

Perform deep analysis on:
1. AI-Generated Detection (unnatural textures, GAN artifacts, synthetic lighting).
2. Editing Detection (cloning, resolution inconsistency).
3. Internet Reuse/Relevance (Perspective realism).
4. Real-World Authenticity (Camera noise, environmental randomness).

INPUT DATA:
Image: {{media url=imageDataUri}}
GPS: {{{geoLocation.lat}}}, {{{geoLocation.lng}}}
Time: {{{timestamp}}}

If any fraud is detected, status MUST be REJECTED and allow_complaint_submission MUST be false.
Reasoning should be concise and professional.`,
});

const aiImageAuthenticityValidatorFlow = ai.defineFlow(
  {
    name: 'aiImageAuthenticityValidatorFlow',
    inputSchema: ImageAuthenticityInputSchema,
    outputSchema: ImageAuthenticityOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image',
      prompt: validationPrompt(input),
      config: {
        responseModalities: ['TEXT'],
      },
    });
    return output!;
  }
);

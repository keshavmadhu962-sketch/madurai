'use server';
/**
 * @fileOverview An AI agent for predicting civic issue hotspots.
 *
 * - predictCivicIssueHotspots - A function that handles the civic issue hotspot prediction process.
 * - AiHotspotPredictionInput - The input type for the predictCivicIssueHotspots function.
 * - AiHotspotPredictionOutput - The return type for the predictCivicIssueHotspots function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const AiHotspotPredictionInputSchema = z.object({
  historicalData: z.string().describe('Historical data of past civic issues, including location, type, date, and resolution status, in JSON format.'),
  realtimeReports: z.array(z.string()).describe('A list of recent, unaddressed civic issue reports.'),
  additionalContext: z.string().optional().describe('Any additional contextual information like weather forecasts, upcoming events, or demographic changes.'),
});
export type AiHotspotPredictionInput = z.infer<typeof AiHotspotPredictionInputSchema>;

// Output Schema
const AiHotspotPredictionOutputSchema = z.object({
  predictedHotspots: z.array(z.object({
    location: z.string().describe('The predicted location of the civic issue hotspot (e.g., street name, ward number).'),
    issueType: z.string().describe('The type of civic issue predicted (e.g., "garbage accumulation", "potholes", "drainage blockage").'),
    reasoning: z.string().describe('The reasoning behind the prediction, based on historical data and real-time reports.'),
    confidence: z.number().min(0).max(1).describe('A confidence score for the prediction, ranging from 0 (low confidence) to 1 (high confidence).'),
  })).describe('A list of predicted civic issue hotspots.'),
});
export type AiHotspotPredictionOutput = z.infer<typeof AiHotspotPredictionOutputSchema>;

// Wrapper function
export async function predictCivicIssueHotspots(input: AiHotspotPredictionInput): Promise<AiHotspotPredictionOutput> {
  return aiHotspotPredictionFlow(input);
}

// Prompt definition
const prompt = ai.definePrompt({
  name: 'aiHotspotPredictionPrompt',
  input: {schema: AiHotspotPredictionInputSchema},
  output: {schema: AiHotspotPredictionOutputSchema},
  prompt: `You are an expert urban planning AI assistant tasked with predicting potential civic issue hotspots in Madurai.
Analyze the provided historical data and real-time reports to identify areas where civic issues are likely to occur or worsen.

Historical Data:
{{{historicalData}}}

Real-time Reports:
{{#each realtimeReports}}- {{{this}}}
{{/each}}

{{#if additionalContext}}
Additional Context:
{{{additionalContext}}}
{{/if}}

Based on this information, predict specific locations that are likely to become civic issue hotspots, specify the type of issue, provide a concise reasoning for your prediction, and assign a confidence score (0 to 1). Focus on actionable predictions that can help municipal officers deploy resources proactively.
`,
});

// Flow definition
const aiHotspotPredictionFlow = ai.defineFlow(
  {
    name: 'aiHotspotPredictionFlow',
    inputSchema: AiHotspotPredictionInputSchema,
    outputSchema: AiHotspotPredictionOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);

'use server';
/**
 * @fileOverview Implements the AI-powered waste matching system for the Poo-Chakram marketplace.
 * It intelligently matches organic waste listed by residents with farmers who need it.
 *
 * - aiWasteMatching - A function that handles the organic waste matching process.
 * - AiWasteMatchingInput - The input type for the aiWasteMatching function.
 * - AiWasteMatchingOutput - The return type for the aiWasteMatching function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema for the AI Waste Matching flow
const AiWasteMatchingInputSchema = z.object({
  wasteType: z.string().describe('The type of organic waste being listed (e.g., "kitchen scraps", "temple flowers", "coconut shells").'),
  quantity: z.string().describe('The quantity of the organic waste (e.g., "5kg", "large bag", "weekly supply").'),
  residentLocation: z.string().describe('The location of the resident listing the waste (e.g., "Madurai Main", "Anna Nagar").'),
  description: z.string().optional().describe('An optional detailed description of the waste, including any specific conditions or characteristics.'),
});
export type AiWasteMatchingInput = z.infer<typeof AiWasteMatchingInputSchema>;

// Output Schema for the AI Waste Matching flow
const AiWasteMatchingOutputSchema = z.object({
  matches: z.array(z.object({
    farmerId: z.string().describe('Unique identifier for the matched farmer.'),
    farmerName: z.string().describe('The name of the matched farmer.'),
    farmLocation: z.string().describe('The location of the farmer\u0027s farm.'),
    matchReason: z.string().describe('A detailed explanation of why this farmer is a good match for the listed waste, considering type, quantity, specific requirements, and proximity.'),
    contactInfo: z.string().optional().describe('Contact information for the farmer (e.g., phone number, email).'),
  })).describe('A list of farmers intelligently matched with the listed organic waste.'),
  noMatchReason: z.string().optional().describe('If no suitable farmers are found, this field explains why.'),
});
export type AiWasteMatchingOutput = z.infer<typeof AiWasteMatchingOutputSchema>;

/**
 * Tool to simulate retrieving farmers who need specific types of organic waste.
 * In a real application, this would query a database or external service.
 */
const getFarmersNeedingWaste = ai.defineTool(
  {
    name: 'getFarmersNeedingWaste',
    description: 'Retrieves a list of farmers who are currently looking for specific types of organic waste, optionally filtered by waste type and proximity to a resident location.',
    inputSchema: z.object({
      wasteType: z.string().optional().describe('The type of organic waste to search for (e.g., "kitchen scraps", "temple flowers").'),
      residentLocation: z.string().optional().describe('The resident\u0027s location to find farmers nearby.'),
    }),
    outputSchema: z.array(z.object({
      id: z.string().describe('Unique ID of the farmer.'),
      name: z.string().describe('Name of the farmer.'),
      farmLocation: z.string().describe('Location of the farmer\u0027s farm.'),
      neededWasteType: z.string().describe('Type of waste the farmer needs.'),
      neededQuantity: z.string().describe('Quantity of waste the farmer needs.'),
      specificRequirements: z.string().optional().describe('Any specific requirements for the waste (e.g., "must be fresh", "no pesticides").'),
      contactInfo: z.string().describe('Contact information for the farmer.'),
    })),
  },
  async (input) => {
    // Mock data for demonstration. In a real app, this would query a database or external service.
    const allFarmers = [
      {
        id: 'farmer-001',
        name: 'Kumar Organics',
        farmLocation: 'Vellore, Madurai',
        neededWasteType: 'kitchen scraps',
        neededQuantity: '10kg weekly',
        specificRequirements: 'No meat, mostly vegetable peels and fruit waste.',
        contactInfo: 'kumar.organics@example.com',
      },
      {
        id: 'farmer-002',
        name: 'Priya Farms',
        farmLocation: 'Alanganallur, Madurai',
        neededWasteType: 'temple flowers',
        neededQuantity: 'large bags daily',
        specificRequirements: 'Fresh, unbroken flowers for composting.',
        contactInfo: '+91-9876543210',
      },
      {
        id: 'farmer-003',
        name: 'Gopal Compost',
        farmLocation: 'Melur, Madurai',
        neededWasteType: 'coconut shells',
        neededQuantity: 'truckload monthly',
        specificRequirements: 'Dried coconut shells for coir production.',
        contactInfo: 'gopal.compost@example.com',
      },
      {
        id: 'farmer-004',
        name: 'Shanti Nurseries',
        farmLocation: 'Thirupparankundram, Madurai',
        neededWasteType: 'kitchen scraps',
        neededQuantity: '5kg daily',
        specificRequirements: 'Mixed fruit and vegetable scraps for vermicompost.',
        contactInfo: '+91-9988776655',
      },
      {
        id: 'farmer-005',
        name: 'Murugan Farms',
        farmLocation: 'Usilampatti, Madurai',
        neededWasteType: 'fruit pulp',
        neededQuantity: '20kg weekly',
        specificRequirements: 'Especially interested in mango and banana peels.',
        contactInfo: 'murugan.farms@example.com'
      }
    ];

    let filteredFarmers = allFarmers;

    if (input.wasteType) {
      filteredFarmers = filteredFarmers.filter(farmer =>
        farmer.neededWasteType.toLowerCase().includes(input.wasteType!.toLowerCase())
      );
    }

    // In a production scenario, 'residentLocation' would be used for proximity filtering.
    // For this mock implementation, we'll return all relevant farmers regardless of location.
    return filteredFarmers;
  }
);

/**
 * Defines the prompt for the AI to intelligently match organic waste with farmers.
 * It utilizes the 'getFarmersNeedingWaste' tool to gather farmer information.
 */
const wasteMatchingPrompt = ai.definePrompt({
  name: 'wasteMatchingPrompt',
  input: { schema: AiWasteMatchingInputSchema },
  output: { schema: AiWasteMatchingOutputSchema },
  tools: [getFarmersNeedingWaste],
  prompt: `You are an AI assistant for the "Poo-Chakram: Waste-to-Wealth Marketplace". Your goal is to intelligently match organic waste listed by residents with farmers who need it for composting, fertilizer, or other agricultural purposes.

The resident has listed the following organic waste:
Waste Type: {{{wasteType}}}
Quantity: {{{quantity}}}
Resident Location: {{{residentLocation}}}
Description: {{{description}}}

You have access to a tool called 'getFarmersNeedingWaste' which can retrieve information about farmers who are looking for specific types of organic waste.

Based on the resident's waste details, use the 'getFarmersNeedingWaste' tool to find suitable farmers. The tool allows filtering by waste type and resident location, though proximity filtering is not yet fully implemented in the tool itself. Always prioritize matching based on waste type and then consider quantity and specific requirements.

Then, critically analyze the returned farmer data and provide the BEST matches. Try to find at least one match if possible. If multiple farmers are equally suitable, list them all.
For each match, explain precisely why it is a good match, considering waste type, quantity, specific requirements, and perceived proximity (based on locations provided).
If no suitable farmers are found after using the tool, provide a clear explanation for why a match could not be made in the 'noMatchReason' field.

Output the matches in the specified JSON format. If no matches are found, the 'matches' array should be empty, and 'noMatchReason' should be populated.`,
});

/**
 * Genkit Flow that orchestrates the AI-powered organic waste matching process.
 * It takes resident waste details as input and returns a list of matched farmers.
 */
const aiWasteMatchingFlow = ai.defineFlow(
  {
    name: 'aiWasteMatchingFlow',
    inputSchema: AiWasteMatchingInputSchema,
    outputSchema: AiWasteMatchingOutputSchema,
  },
  async (input) => {
    // The prompt handles the tool invocation and reasoning based on its definition.
    const { output } = await wasteMatchingPrompt(input);
    return output!;
  }
);

/**
 * A wrapper function to execute the AI-powered organic waste matching flow.
 * @param input - The details of the organic waste listed by the resident.
 * @returns A promise that resolves to the matching results, including matched farmers or a reason for no match.
 */
export async function aiWasteMatching(input: AiWasteMatchingInput): Promise<AiWasteMatchingOutput> {
  return aiWasteMatchingFlow(input);
}

import { config } from 'dotenv';
config();

import '@/ai/flows/ai-issue-classification.ts';
import '@/ai/flows/ai-waste-classification-flow.ts';
import '@/ai/flows/ai-hotspot-prediction.ts';
import '@/ai/flows/ai-audio-story-generation.ts';
import '@/ai/flows/ai-waste-matching.ts';
import '@/ai/flows/ai-civic-assistant.ts';
import '@/ai/flows/ai-image-authenticity-validator.ts';

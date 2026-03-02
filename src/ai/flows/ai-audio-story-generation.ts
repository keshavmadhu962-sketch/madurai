'use server';
/**
 * @fileOverview Cinematic AI Heritage Storyteller for Clean Madurai 360.
 *
 * This flow generates professional, documentary-style historical narrations
 * with high-quality Tamil TTS and cinematic audio directions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import wav from 'wav';

const AudioStoryGenerationInputSchema = z.object({
  locationName: z.string().describe('The name of the location in Madurai.'),
  userLanguage: z.enum(['English', 'Tamil', 'Hindi', 'Malayalam', 'Kannada']).default('English'),
  historicalPeriod: z.string().optional().default('Pandya/Nayak').describe('Historical period (e.g., Pandya, Nayak).'),
  monumentType: z.string().optional().default('Monument').describe('Type of monument (e.g., Temple, Palace, Museum).'),
  userName: z.string().optional().default('Citizen'),
  rewardPoints: z.number().optional().default(50),
  contextType: z.enum(['heritage', 'utility']).optional().default('heritage'),
});
export type AudioStoryGenerationInput = z.infer<typeof AudioStoryGenerationInputSchema>;

const AudioStoryGenerationOutputSchema = z.object({
  title: z.string(),
  language: z.string(),
  durationEstimate: z.string(),
  narrationScript: z.string(),
  backgroundMusicSuggestion: z.string(),
  closingMessage: z.string(),
  audioDataUri: z.string(),
});
export type AudioStoryGenerationOutput = z.infer<typeof AudioStoryGenerationOutputSchema>;

const storyPrompt = ai.definePrompt({
  name: 'audioStoryPrompt',
  input: { schema: AudioStoryGenerationInputSchema },
  output: {
    schema: z.object({
      title: z.string(),
      language: z.string(),
      durationEstimate: z.string(),
      narrationScript: z.string(),
      backgroundMusicSuggestion: z.string(),
      closingMessage: z.string(),
    }),
  },
  prompt: `You are an award-winning cinematic heritage storyteller and documentary narrator for "Madurai 360".
Your goal is to create a majestic, emotionally powerful narration about {{{locationName}}} in Madurai.

VOICE STYLE & PACE:
- Deep, clear, professional narrator voice.
- Calm and majestic tone with historical depth.
- Slow and respectful pacing.
- If language is Tamil, use a clear professional Tamil accent with slight Madurai pride (not slang).

AUDIO DIRECTION:
- State the title clearly.
- Add a 1-second pause after the title.
- Add natural breathing pauses between paragraphs.
- Emphasize historical terms like "மீனாட்சி அம்மன் கோவில்", "நாயக்கர் வம்சம்", "170 அடி உயரம்", "பக்தியின் அடையாளம்".
- Add an emotional 2-second pause before the final quote.

CONTENT STRUCTURE:
1. Cinematic Title.
2. Introduction to the historical significance of {{{locationName}}} (Period: {{{historicalPeriod}}}).
3. Vivid imagery describing the architecture, colorful sculptures, and heritage.
4. A "Did you know?" historical fact about this spot.
5. Closing Message connecting the user's action to history.

FINAL QUOTE:
If language is Tamil: "மதுரை வெறும் நகரம் மட்டுமல்ல. அது ஒரு வாழும் கதை."
If language is English: "Madurai is not just a city. It is a living story."

Language: {{{userLanguage}}}
Output the script optimized for high-quality text-to-speech.`,
});

export async function generateAudioStory(input: AudioStoryGenerationInput): Promise<AudioStoryGenerationOutput> {
  return audioStoryGenerationFlow(input);
}

const audioStoryGenerationFlow = ai.defineFlow(
  {
    name: 'audioStoryGenerationFlow',
    inputSchema: AudioStoryGenerationInputSchema,
    outputSchema: AudioStoryGenerationOutputSchema,
  },
  async (input) => {
    // 1. Generate cinematic script
    const { output } = await storyPrompt(input);
    if (!output) throw new Error('Failed to generate narration script');

    // 2. Generate Audio via high-quality TTS
    const voiceMap: Record<string, string> = {
      'English': 'Algenib',
      'Tamil': 'Achernar', // Achernar is excellent for deep, professional Tamil narration
      'Hindi': 'Hi-IN-Wavenet-D',
    };

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      prompt: `${output.title}. ... ${output.narrationScript}. ... ${output.closingMessage}`,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { 
              voiceName: voiceMap[input.userLanguage] || 'Algenib'
            },
          },
        },
      },
    });

    if (!media || !media.url) throw new Error('TTS generation failed');

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const wavBase64 = await toWav(audioBuffer);

    return {
      ...output,
      audioDataUri: 'data:audio/wav;base64,' + wavBase64,
    };
  }
);

async function toWav(pcmData: Buffer, channels = 1, rate = 24000, sampleWidth = 2): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({ channels, sampleRate: rate, bitDepth: sampleWidth * 8 });
    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => bufs.push(d));
    writer.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));
    writer.write(pcmData);
    writer.end();
  });
}
/**
 * @fileOverview Production-grade Story Narration Engine for Clean Madurai 360.
 * Handles speech synthesis, text processing, voice management, and linguistic accuracy.
 */

export type NarrationState = 'IDLE' | 'PLAYING' | 'PAUSED' | 'COMPLETED';

interface EngineConfig {
  language: 'en' | 'ta' | 'hi';
  voiceType: 'male' | 'female';
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: (charIndex: number) => void;
  onError?: (err: any) => void;
}

/**
 * Robust utility to convert numeric values to words for high-quality TTS.
 */
export function convertNumbersToWords(text: string, lang: 'en' | 'ta' | 'hi'): string {
  const map: Record<string, Record<number, string>> = {
    ta: {
      3: 'மூன்று', 4: 'நான்கு', 5: 'ஐந்து', 6: 'ஆறு', 7: 'ஏழு', 
      16: 'பதினாறாம்', 17: 'பதினேழாம்', 20: 'இருபது', 50: 'ஐம்பது', 
      170: 'நூற்று எழுபது', 1000: 'ஆயிரம்'
    },
    hi: {
      3: 'तीन', 4: 'चार', 5: 'पाँच', 6: 'छह', 7: 'सात', 
      16: 'सोलहवीं', 17: 'सत्रहवीं', 20: 'बीस', 50: 'पचास', 
      170: 'एक सौ सत्तर', 1000: 'एक हजार'
    },
    en: {
      3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 
      16: 'sixteenth', 17: 'seventeenth', 20: 'twenty', 50: 'fifty', 
      170: 'one hundred and seventy', 1000: 'one thousand'
    }
  };

  const currentMap = map[lang] || map['en'];
  let processed = text;

  const numbers = text.match(/\d+/g);
  if (numbers) {
    const uniqueNums = Array.from(new Set(numbers.map(Number))).sort((a, b) => b - a);
    uniqueNums.forEach(num => {
      if (currentMap[num]) {
        processed = processed.replace(new RegExp(`\\b${num}\\b`, 'g'), currentMap[num]);
      }
    });
  }

  return processed;
}

export class StoryNarrationEngine {
  private static instance: StoryNarrationEngine;
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  private constructor() {
    if (typeof window !== 'undefined') {
      this.synth = window.speechSynthesis;
    }
  }

  public static getInstance(): StoryNarrationEngine {
    if (!StoryNarrationEngine.instance) {
      StoryNarrationEngine.instance = new StoryNarrationEngine();
    }
    return StoryNarrationEngine.instance;
  }

  /**
   * Finds the best system voice matching language and gender preferences.
   */
  private getBestVoice(lang: string, type: 'male' | 'female'): SpeechSynthesisVoice | null {
    if (!this.synth) return null;
    const voices = this.synth.getVoices();
    const langPrefix = lang === 'ta' ? 'ta' : lang === 'hi' ? 'hi' : 'en';
    
    let filtered = voices.filter(v => v.lang.toLowerCase().startsWith(langPrefix));
    if (filtered.length === 0) return null;

    const maleKeywords = ['male', 'guy', 'david', 'microsoft david', 'prakash', 'rishabh'];
    const femaleKeywords = ['female', 'girl', 'zira', 'microsoft zira', 'sangeeta', 'vani', 'heera'];

    const targetKeywords = type === 'male' ? maleKeywords : femaleKeywords;
    const matched = filtered.find(v => 
      targetKeywords.some(kw => v.name.toLowerCase().includes(kw))
    );

    return matched || filtered[0];
  }

  /**
   * Orchestrates the full narration process.
   */
  public speak(text: string, config: EngineConfig) {
    if (!this.synth) return;

    this.stop();

    // Text preprocessing
    let processedText = convertNumbersToWords(text, config.language);
    
    // Create utterance
    const utterance = new SpeechSynthesisUtterance(processedText);
    
    // Voice configuration
    const voice = this.getBestVoice(config.language, config.voiceType);
    if (voice) utterance.voice = voice;
    
    utterance.lang = config.language === 'ta' ? 'ta-IN' : config.language === 'hi' ? 'hi-IN' : 'en-US';
    utterance.rate = config.rate || 0.95; // Slightly slower for better storytelling clarity
    utterance.pitch = 1;

    // Callbacks
    utterance.onstart = () => config.onStart?.();
    utterance.onend = () => config.onEnd?.();
    utterance.onboundary = (e) => config.onBoundary?.(e.charIndex);
    utterance.onerror = (e) => config.onError?.(e);

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  public pause() {
    this.synth?.pause();
  }

  public resume() {
    this.synth?.resume();
  }

  public stop() {
    this.synth?.cancel();
    this.currentUtterance = null;
  }

  public isPaused(): boolean {
    return this.synth?.paused || false;
  }

  public isSpeaking(): boolean {
    return this.synth?.speaking || false;
  }
}

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'ta' | 'hi';
export type VoiceType = 'male' | 'female';

interface TranslationDictionary {
  [key: string]: {
    en: string;
    ta: string;
    hi: string;
  };
}

export const translations: TranslationDictionary = {
  // Navigation
  nav_home: { en: 'Home', ta: 'முகப்பு', hi: 'होम' },
  nav_complaints: { en: 'Complaints', ta: 'புகார்கள்', hi: 'शिकायतें' },
  nav_recycle: { en: 'Recycle', ta: 'மறுசுழற்சி', hi: 'रीसायकल' },
  nav_marketplace: { en: 'Marketplace', ta: 'சந்தை', hi: 'बाजार' },
  nav_heritage: { en: 'Heritage', ta: 'பாரம்பரியம்', hi: 'विरासत' },
  nav_toilets: { en: 'Public Toilets', ta: 'பொது கழிப்பறைகள்', hi: 'सार्वजनिक शौचालय' },
  nav_analytics: { en: 'Analytics', ta: 'பகுப்பாய்வு', hi: 'विश्लेषण' },
  nav_rewards: { en: 'Rewards', ta: 'வெகுமதிகள்', hi: 'पुरस्कार' },
  nav_assistant: { en: 'Assistant', ta: 'உதவியாளர்', hi: 'सहायक' },
  nav_settings: { en: 'Settings', ta: 'அமைப்புகள்', hi: 'सेटिंग்ஸ்' },
  
  // App Shell & Global UI
  app_title: { en: 'Madurai 360', ta: 'மதுரை 360', hi: 'मदुरै 360' },
  app_subtitle: { en: 'Smart City Portal', ta: 'ஸ்மார்ட் சிட்டி போர்டல்', hi: 'स्मार्ट सिटी पोर्टल' },
  total_points: { en: 'Green Points', ta: 'பசுமை புள்ளிகள்', hi: 'ग्रीन पॉइंट्स' },
  reputation_score: { en: 'Reputation', ta: 'நற்பெயர்', hi: 'प्रतिष्ठा' },
  outside_limits: { en: 'Outside Limits', ta: 'எல்லைக்கு வெளியே', hi: 'सीमा के बाहर' },
  ward_label: { en: 'Ward', ta: 'வார்டு', hi: 'वार्ड' },
  living_story_quote: { en: '"Madurai is not just a city. It is a living story."', ta: '"மதுரை வெறும் நகரம் மட்டுமல்ல. அது ஒரு வாழும் கதை."', hi: '"मदुरै सिर्फ एक शहर नहीं है। यह एक जीवित कहानी है।"' },

  // Home Hero
  hero_title: { en: 'CLEAN MADURAI 360', ta: 'தூய்மையான மதுரை 360', hi: 'स्वच्छ मदुरै 360' },
  hero_subtitle: { 
    en: 'Join the movement to make Madurai the cleanest city in India. Track, report, and contribute to a healthier city.', 
    ta: 'மதுரையை இந்தியாவின் தூய்மையான நகரமாக மாற்றும் இயக்கத்தில் இணையுங்கள். உங்கள் பங்களிப்பை பதிவு செய்யுங்கள்.', 
    hi: 'मदुरै को भारत का सबसे स्वच्छ शहर बनाने के आंदोलन में शामिल हों। अपनी भागीदारी दर्ज करें।' 
  },

  // Complaints Page
  mod_complaints_title: { en: 'Civic Complaints', ta: 'குடிமைப் புகார்கள்', hi: 'नागरिक शिकायतें' },
  complaints_points_msg: { en: 'Complaint verified. +50 Green Points earned!', ta: 'புகார் சரிபார்க்கப்பட்டது. +50 பசுமை புள்ளிகள் கிடைத்தன!', hi: 'शिकायत सत्यापित। +50 ग्रीन पॉइंट्स मिले!' },

  // Settings Page
  settings_title: { en: 'Settings', ta: 'அமைப்புகள்', hi: 'सेटिंग்ஸ்' },
  settings_desc: { en: 'Manage your app preferences and localization.', ta: 'உங்கள் பயன்பாட்டு விருப்பத்தேர்வுகள் மற்றும் மொழியை நிர்வகிக்கவும்.', hi: 'अपनी ऐप प्राथमिकताओं और स्थानीयकरण को प्रबंधित करें।' },

  // Storyteller
  story_completed: { en: 'Story Completed', ta: 'கதை முடிந்தது', hi: 'कहानी पूरी हुई' },
  points_earned: { en: 'Points Earned', ta: 'புள்ளிகள் கிடைத்தன', hi: 'अंक मिले' },

  // Recycle Page
  mod_recycle_title: { en: 'Recycle & AI Reminders', ta: 'மறுசுழற்சி & AI நினைவூட்டல்கள்', hi: 'रीसायकल और एआई रिमाइंडर' },
  recycle_points_msg: { en: 'Waste logged. +20 Green Points added!', ta: 'கழிவு பதிவு செய்யப்பட்டது. +20 பசுமை புள்ளிகள் சேர்க்கப்பட்டன!', hi: 'कचरा दर्ज किया गया। +20 ग्रीन पॉइंट्स जोड़े गए!' },

  // Chatbot Messages
  bot_initial: { en: 'Hello! 👋 I am CivicAI, your assistant for Clean Madurai 360. How can I help you today?', ta: 'வணக்கம்! 👋 நான் CivicAI, தூய்மையான மதுரை 360க்கான உங்கள் உதவியாளர். இன்று நான் உங்களுக்கு எப்படி உதவ முடியும்?', hi: 'नमस्ते! 👋 मैं CivicAI हूं, क्लीन मदुरै 360 के लिए आपका सहायक। आज मैं आपकी क्या मदद कर सकता हूं?' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  voiceType: VoiceType;
  setVoiceType: (type: VoiceType) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [voiceType, setVoiceTypeState] = useState<VoiceType>('female');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('appLanguage') as Language;
    if (savedLang && ['en', 'ta', 'hi'].includes(savedLang)) {
      setLanguageState(savedLang);
    }
    
    const savedVoice = localStorage.getItem('appVoiceType') as VoiceType;
    if (savedVoice && ['male', 'female'].includes(savedVoice)) {
      setVoiceTypeState(savedVoice);
    }
    
    setIsInitialized(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('appLanguage', lang);
    if (typeof window !== 'undefined') {
      window.speechSynthesis.cancel();
    }
  };

  const setVoiceType = (type: VoiceType) => {
    setVoiceTypeState(type);
    localStorage.setItem('appVoiceType', type);
  };

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) return key;
    return entry[language] || entry['en'];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, voiceType, setVoiceType, t }}>
      {isInitialized ? children : null}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

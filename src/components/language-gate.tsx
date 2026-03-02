
'use client';

import React, { useEffect, useState } from 'react';
import { useLanguage, Language } from '@/context/language-context';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe } from 'lucide-react';

export function LanguageGate({ children }: { children: React.ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const [showGate, setShowGate] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const savedLang = localStorage.getItem('appLanguage');
    if (!savedLang) {
      setShowGate(true);
    }
  }, []);

  const handleSelect = (lang: Language) => {
    setLanguage(lang);
    setShowGate(false);
  };

  if (!isMounted) return null;

  if (showGate) {
    return (
      <div className="fixed inset-0 z-[200] bg-primary flex items-center justify-center p-6 animate-in fade-in duration-500">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="pattern-hex" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M20 0l20 10v20L20 40 0 30V10z" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#pattern-hex)" />
          </svg>
        </div>

        <Card className="w-full max-w-md border-none shadow-2xl bg-white/95 backdrop-blur-md animate-in zoom-in-95 duration-700">
          <CardHeader className="text-center space-y-4 pb-2">
            <Logo className="mx-auto" />
            <div className="space-y-1">
              <CardTitle className="text-2xl font-black font-headline text-primary uppercase tracking-tight flex items-center justify-center gap-2">
                <Globe className="h-5 w-5 text-accent" />
                Choose Your Language
              </CardTitle>
              <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Select your preferred experience</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <Button 
              variant="outline" 
              className="w-full h-16 text-lg font-bold border-primary/10 hover:bg-primary hover:text-white transition-all group"
              onClick={() => handleSelect('en')}
            >
              English
              <span className="ml-auto text-[10px] opacity-40 group-hover:opacity-100 uppercase tracking-tighter font-black">Next</span>
            </Button>
            <Button 
              variant="outline" 
              className="w-full h-16 text-xl font-bold border-primary/10 hover:bg-primary hover:text-white transition-all group"
              onClick={() => handleSelect('ta')}
            >
              தமிழ்
              <span className="ml-auto text-[10px] opacity-40 group-hover:opacity-100 uppercase tracking-tighter font-black">அடுத்து</span>
            </Button>
            <Button 
              variant="outline" 
              className="w-full h-16 text-xl font-bold border-primary/10 hover:bg-primary hover:text-white transition-all group"
              onClick={() => handleSelect('hi')}
            >
              हिंदी
              <span className="ml-auto text-[10px] opacity-40 group-hover:opacity-100 uppercase tracking-tighter font-black">अगला</span>
            </Button>
          </CardContent>
          <div className="p-6 pt-0 text-center">
            <p className="text-[10px] text-muted-foreground font-medium italic opacity-60">
              "Madurai is not just a city. It is a living story."
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}

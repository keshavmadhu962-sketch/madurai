'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useLanguage, Language, VoiceType } from '@/context/language-context';
import { Globe, Shield, Bell, Smartphone, CheckCircle2, User, UserCircle, Volume2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { StoryNarrationEngine } from '@/lib/story-engine';

export default function SettingsPage() {
  const { language, setLanguage, voiceType, setVoiceType, t } = useLanguage();
  const { toast } = useToast();

  const languages = [
    { id: 'en', name: 'English', native: 'English' },
    { id: 'ta', name: 'Tamil', native: 'தமிழ்' },
    { id: 'hi', name: 'Hindi', native: 'हिंदी' },
  ];

  const voiceTypes = [
    { id: 'female', label: t('female'), icon: UserCircle },
    { id: 'male', label: t('male'), icon: User },
  ];

  const handlePreviewVoice = () => {
    const engine = StoryNarrationEngine.getInstance();
    
    engine.speak(t('preview_text'), {
      language,
      voiceType,
      onStart: () => {
        toast({
          title: t('preview_voice'),
          description: t('preview_text'),
        });
      }
    });
  };

  return (
    <div className="p-4 lg:p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold font-headline text-primary tracking-tight">{t('settings_title')}</h1>
        <p className="text-muted-foreground">{t('settings_desc')}</p>
      </header>

      <div className="grid gap-8">
        {/* Language Section */}
        <Card className="border-none shadow-sm bg-white overflow-hidden">
          <CardHeader className="bg-secondary/30 pb-6 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Globe className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg font-headline text-primary">{t('lang_section')}</CardTitle>
                <CardDescription className="text-xs">{t('lang_help')}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <RadioGroup 
              value={language} 
              onValueChange={(val) => setLanguage(val as Language)}
              className="grid sm:grid-cols-3 gap-4"
            >
              {languages.map((lang) => (
                <div key={lang.id}>
                  <RadioGroupItem
                    value={lang.id}
                    id={lang.id}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={lang.id}
                    className={cn(
                      "flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-white p-6 hover:bg-secondary/20 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all cursor-pointer group",
                      language === lang.id && "border-primary bg-primary/5"
                    )}
                  >
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-secondary mb-3 group-hover:scale-110 transition-transform">
                      <span className="text-lg font-bold text-primary">{lang.id.toUpperCase()}</span>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-black text-primary uppercase tracking-wider">{lang.name}</p>
                      <p className="text-[10px] text-muted-foreground font-bold">{lang.native}</p>
                    </div>
                    {language === lang.id && (
                      <CheckCircle2 className="h-4 w-4 text-primary mt-3 animate-in zoom-in duration-300" />
                    )}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Voice Settings Section */}
        <Card className="border-none shadow-sm bg-white overflow-hidden">
          <CardHeader className="bg-secondary/30 pb-6 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent rounded-lg">
                <Volume2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg font-headline text-primary">{t('voice_settings')}</CardTitle>
                <CardDescription className="text-xs">{t('voice_help')}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{t('voice_type')}</Label>
              <RadioGroup 
                value={voiceType} 
                onValueChange={(val) => setVoiceType(val as VoiceType)}
                className="grid sm:grid-cols-2 gap-4"
              >
                {voiceTypes.map((type) => (
                  <div key={type.id}>
                    <RadioGroupItem value={type.id} id={`voice-${type.id}`} className="peer sr-only" />
                    <Label
                      htmlFor={`voice-${type.id}`}
                      className={cn(
                        "flex items-center gap-4 rounded-xl border-2 border-muted bg-white p-4 hover:bg-secondary/20 peer-data-[state=checked]:border-accent peer-data-[state=checked]:bg-accent/5 transition-all cursor-pointer group",
                        voiceType === type.id && "border-accent bg-accent/5"
                      )}
                    >
                      <div className="p-2 rounded-full bg-secondary text-primary group-hover:bg-accent group-hover:text-white transition-colors">
                        <type.icon className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-primary">{type.label}</span>
                      {voiceType === type.id && (
                        <CheckCircle2 className="h-4 w-4 text-accent ml-auto animate-in zoom-in duration-300" />
                      )}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <Button 
              variant="outline" 
              className="w-full h-12 border-accent/20 text-accent font-bold gap-2 hover:bg-accent hover:text-white transition-all"
              onClick={handlePreviewVoice}
            >
              <Sparkles className="h-4 w-4" />
              {t('preview_voice')}
            </Button>
          </CardContent>
        </Card>

        <div className="grid sm:grid-cols-2 gap-6 opacity-50 grayscale pointer-events-none">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-headline uppercase tracking-widest">Notifications</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground italic">Coming soon: Smart waste alerts and drive reminders.</p>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-headline uppercase tracking-widest">Privacy & Security</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground italic">Manage your biometric verification and GPS data logs.</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="text-center pt-8 border-t">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] opacity-40">
          Madurai 360 v1.0.5 • Production Build
        </p>
      </div>
    </div>
  );
}

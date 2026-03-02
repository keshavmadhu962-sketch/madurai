"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { 
  Music, 
  MapPin, 
  Star, 
  Award, 
  ChevronRight, 
  Play, 
  Pause, 
  Square, 
  Lock, 
  Sparkles, 
  X, 
  Volume2,
  Globe,
  Clock,
  Zap,
  CheckCircle2,
  MoreVertical,
  ShieldCheck,
  Loader2,
  Tv,
  Crown,
  RotateCcw
} from "lucide-react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/context/language-context"
import { generateAudioStory } from "@/ai/flows/ai-audio-story-generation"
import { useUser } from "@/firebase"
import { StoryNarrationEngine } from "@/lib/story-engine"

type Category = 'FREE' | 'POPULAR' | 'PREMIUM';

interface Episode {
  id: string;
  titleKey: string;
  subtitleKey: string;
  durationKey: string;
  image: string;
  textKey: string;
  category: Category;
}

export default function KadhaiSolliPage() {
  const { toast } = useToast()
  const { user } = useUser()
  const { t, language, voiceType } = useLanguage()
  
  // Persistent progress logic
  const [unlockedStoryIds, setUnlockedStoryIds] = React.useState<string[]>([])
  const [completedStoryIds, setCompletedStoryIds] = React.useState<string[]>([])
  
  const EPISODES: Episode[] = React.useMemo(() => [
    {
      id: "ep_1",
      titleKey: 'story_guardian_title',
      subtitleKey: 'story_guardian_subtitle',
      durationKey: 'story_guardian_duration',
      image: "https://picsum.photos/seed/madurai1/800/600",
      textKey: 'story_guardian_text',
      category: 'FREE'
    },
    {
      id: "ep_2",
      titleKey: 'story_rani_title',
      subtitleKey: 'story_rani_subtitle',
      durationKey: 'story_rani_duration',
      image: "https://picsum.photos/seed/rani1/800/600",
      textKey: 'story_rani_text',
      category: 'FREE'
    },
    {
      id: "ep_3",
      titleKey: 'story_vaigai_title',
      subtitleKey: 'story_vaigai_subtitle',
      durationKey: 'story_vaigai_duration',
      image: "https://picsum.photos/seed/vaigai1/800/600",
      textKey: 'story_vaigai_text',
      category: 'POPULAR'
    },
    {
      id: "ep_4",
      titleKey: 'story_sculptor_title',
      subtitleKey: 'story_sculptor_subtitle',
      durationKey: 'story_sculptor_duration',
      image: "https://picsum.photos/seed/sculptor1/800/600",
      textKey: 'story_sculptor_text',
      category: 'POPULAR'
    },
    {
      id: "ep_5",
      titleKey: 'story_mahal_title',
      subtitleKey: 'story_mahal_subtitle',
      durationKey: 'story_mahal_duration',
      image: "https://picsum.photos/seed/mahal1/800/600",
      textKey: 'story_mahal_text',
      category: 'PREMIUM'
    },
    {
      id: "ep_6",
      titleKey: 'story_wedding_title',
      subtitleKey: 'story_wedding_subtitle',
      durationKey: 'story_wedding_duration',
      image: "https://picsum.photos/seed/wedding1/800/600",
      textKey: 'story_wedding_text',
      category: 'PREMIUM'
    },
    {
      id: "ep_7",
      titleKey: 'story_alagar_title',
      subtitleKey: 'story_alagar_subtitle',
      durationKey: 'story_alagar_duration',
      image: "https://picsum.photos/seed/alagar1/800/600",
      textKey: 'story_alagar_text',
      category: 'PREMIUM'
    },
    {
      id: "ep_8",
      titleKey: 'story_empire_title',
      subtitleKey: 'story_empire_subtitle',
      durationKey: 'story_empire_duration',
      image: "https://picsum.photos/seed/empire1/800/600",
      textKey: 'story_empire_text',
      category: 'PREMIUM'
    },
    {
      id: "ep_9",
      titleKey: 'story_markets_title',
      subtitleKey: 'story_markets_subtitle',
      durationKey: 'story_markets_duration',
      image: "https://picsum.photos/seed/markets1/800/600",
      textKey: 'story_markets_text',
      category: 'PREMIUM'
    }
  ], []);

  React.useEffect(() => {
    const savedCompleted = localStorage.getItem('kadhai_completed_stories')
    if (savedCompleted) {
      const parsed = JSON.parse(savedCompleted);
      setCompletedStoryIds(parsed)
      
      const unlocked = ['ep_1', 'ep_2', 'ep_3', 'ep_4'];
      if (parsed.length >= 3) {
        unlocked.push(...EPISODES.map(e => e.id));
      }
      setUnlockedStoryIds([...new Set(unlocked)])
    } else {
      setUnlockedStoryIds(['ep_1', 'ep_2', 'ep_3', 'ep_4'])
    }
  }, [EPISODES]);

  const markStoryAsCompleted = (id: string) => {
    if (completedStoryIds.includes(id)) return;
    const nextCompleted = [...completedStoryIds, id];
    setCompletedStoryIds(nextCompleted);
    localStorage.setItem('kadhai_completed_stories', JSON.stringify(nextCompleted));

    if (nextCompleted.length === 3) {
      toast({
        title: t('premium_unlocked_msg'),
        description: "All premium stories are now accessible.",
      });
      const unlocked = ['ep_1', 'ep_2', 'ep_3', 'ep_4', ...EPISODES.map(e => e.id)];
      setUnlockedStoryIds([...new Set(unlocked)]);
    }
  };

  // Engine & UI State
  const [activeEpId, setActiveEpId] = React.useState<string | null>(null)
  const [playbackState, setPlaybackState] = React.useState<'IDLE' | 'PLAYING' | 'PAUSED' | 'COMPLETED'>('IDLE');
  const [progress, setProgress] = React.useState(0)
  const [speed, setSpeed] = React.useState(1)
  
  // Cinematic AI states
  const [isCinematicLoading, setIsCinematicLoading] = React.useState(false)
  const [cinematicAudioUri, setCinematicAudioUri] = React.useState<string | null>(null)
  const cinematicAudioRef = React.useRef<HTMLAudioElement | null>(null)

  const activeEp = React.useMemo(() => EPISODES.find(e => e.id === activeEpId) || null, [activeEpId, EPISODES]);
  const progressInterval = React.useRef<NodeJS.Timeout | null>(null)

  React.useEffect(() => {
    return () => {
      stopStory();
    }
  }, [])

  // Auto-stop when settings change
  React.useEffect(() => {
    stopStory();
  }, [language, voiceType]);

  const startProgress = (textLength: number) => {
    if (progressInterval.current) clearInterval(progressInterval.current)
    const words = textLength / 5;
    const totalSeconds = (words / 150) * 60 / speed;
    const incrementPerSecond = 100 / totalSeconds;

    progressInterval.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          if (progressInterval.current) clearInterval(progressInterval.current)
          return 100
        }
        return prev + incrementPerSecond
      })
    }, 1000)
  }

  const handlePlay = () => {
    if (!activeEp) return;

    if (playbackState === 'PAUSED') {
      StoryNarrationEngine.getInstance().resume();
      setPlaybackState('PLAYING');
      startProgress(t(activeEp.textKey).length);
      return;
    }

    const fullNarration = `${t(activeEp.titleKey)}. ${t(activeEp.subtitleKey)}. ${t('ready_to_listen')} ${t(activeEp.durationKey)}. ${t(activeEp.textKey)}. ${t('living_story_quote')}`;

    StoryNarrationEngine.getInstance().speak(fullNarration, {
      language,
      voiceType,
      rate: speed,
      onStart: () => {
        setPlaybackState('PLAYING');
        setProgress(0);
        startProgress(fullNarration.length);
      },
      onEnd: () => {
        setPlaybackState('COMPLETED');
        setProgress(100);
        if (progressInterval.current) clearInterval(progressInterval.current);
        markStoryAsCompleted(activeEp.id);
        toast({ title: t('story_completed'), description: t('eco_points_earned') });
      },
      onError: () => stopStory()
    });
  }

  const pauseStory = () => {
    StoryNarrationEngine.getInstance().pause();
    setPlaybackState('PAUSED');
    if (progressInterval.current) clearInterval(progressInterval.current);
  }

  const stopStory = () => {
    StoryNarrationEngine.getInstance().stop();
    setPlaybackState('IDLE');
    setProgress(0);
    if (progressInterval.current) clearInterval(progressInterval.current);
  }

  const handleSelectEpisode = (epId: string) => {
    const isUnlocked = unlockedStoryIds.includes(epId);
    if (!isUnlocked) {
      toast({ title: t('unlock_tip'), variant: "destructive" });
      return;
    }
    stopStory();
    setActiveEpId(epId);
  }

  const categories: { label: string; key: Category; icon: any; color: string }[] = [
    { label: t('cat_free'), key: 'FREE', icon: Music, color: 'text-green-500' },
    { label: t('cat_popular'), key: 'POPULAR', icon: Star, color: 'text-yellow-500' },
    { label: t('cat_premium'), key: 'PREMIUM', icon: Crown, color: 'text-accent' },
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-2">
        <h1 className="text-3xl font-bold font-headline text-primary tracking-tight">{t('story_player_title')}</h1>
        <p className="text-muted-foreground">{t('story_player_desc')}</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 lg:px-8 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {activeEp ? (
            <Card className="border-none shadow-2xl bg-white overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700 relative group">
              <div className="relative h-[300px] md:h-[400px] w-full overflow-hidden">
                <Image 
                  src={activeEp.image} 
                  alt={t(activeEp.titleKey)} 
                  fill 
                  className="object-cover transition-transform duration-[20s] scale-110 group-hover:scale-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                
                {playbackState === 'PLAYING' && (
                  <div className="absolute top-6 left-6 flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
                    </span>
                    <span className="text-[10px] font-black text-white uppercase tracking-widest drop-shadow-md">
                      {t('now_narrating')}
                    </span>
                  </div>
                )}

                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-6 right-6 text-white hover:bg-white/20"
                  onClick={() => { stopStory(); setActiveEpId(null); }}
                >
                  <X className="h-6 w-6" />
                </Button>

                <div className="absolute bottom-12 left-8 right-8 text-white space-y-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-accent text-white border-none px-2 py-0 text-[9px] uppercase font-bold">{t('nav_heritage')}</Badge>
                    <span className="text-[10px] text-white/70 flex items-center gap-1 font-bold">
                      <Clock className="h-3 w-3" /> {t(activeEp.durationKey)}
                    </span>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black font-headline tracking-tighter uppercase">{t(activeEp.titleKey)}</h2>
                  <p className="text-accent font-bold italic text-sm md:text-base">“{t(activeEp.subtitleKey)}”</p>
                </div>
              </div>

              <CardContent className="p-8 space-y-8 bg-white relative">
                <div className="space-y-2">
                  <Progress value={progress} className="h-1.5 bg-secondary" />
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    <span>{playbackState !== 'IDLE' ? `${Math.floor(progress)}%` : t('ready_to_start')}</span>
                    <span>{t(activeEp.durationKey)}</span>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-tighter">{t('narration_speed')}</p>
                    <Select value={speed.toString()} onValueChange={(v) => { stopStory(); setSpeed(parseFloat(v)); }}>
                      <SelectTrigger className="w-[80px] h-9 text-xs font-bold border-accent/20">
                        <Zap className="h-3 w-3 mr-2 text-accent" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1x</SelectItem>
                        <SelectItem value="1.25">1.25x</SelectItem>
                        <SelectItem value="1.5">1.5x</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-6">
                    <Button 
                      size="icon" 
                      variant="outline" 
                      className="rounded-full w-12 h-12 border-primary/10 text-muted-foreground"
                      onClick={stopStory}
                      disabled={playbackState === 'IDLE'}
                    >
                      <Square className="h-5 w-5 fill-current" />
                    </Button>
                    
                    <Button 
                      size="icon" 
                      className="rounded-full w-20 h-20 bg-primary text-white hover:bg-primary/90 shadow-2xl border-4 border-white transition-transform active:scale-95 relative"
                      onClick={playbackState === 'PLAYING' ? pauseStory : handlePlay}
                    >
                      {playbackState === 'PLAYING' ? (
                        <Pause className="h-8 w-8 fill-current" />
                      ) : (
                        <Play className="h-8 w-8 ml-1 fill-current" />
                      )}
                    </Button>

                    <Button 
                      size="icon" 
                      variant="outline" 
                      className="rounded-full w-12 h-12 border-accent/20 text-accent hover:bg-accent/10"
                      onClick={() => { stopStory(); handlePlay(); }}
                      disabled={playbackState === 'IDLE'}
                    >
                      <RotateCcw className="h-5 w-5" />
                    </Button>
                  </div>

                  <div className="text-right">
                    {playbackState === 'COMPLETED' ? (
                      <div className="flex flex-col items-end gap-1 animate-in zoom-in duration-300">
                        <Badge className="bg-green-100 text-green-700 border-green-200">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> {t('story_completed')}
                        </Badge>
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-tighter">{t('eco_points_earned')}</p>
                      </div>
                    ) : (
                      <div className="text-right space-y-1">
                        <p className="text-xs font-bold text-accent uppercase tracking-widest">{voiceType} voice active</p>
                        <p className="text-xs font-bold text-primary opacity-40 uppercase tracking-tighter">Discover Madurai</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6 bg-secondary/20 rounded-2xl border border-primary/5">
                  <p className="text-sm md:text-base leading-relaxed text-muted-foreground font-medium first-letter:text-4xl first-letter:font-black first-letter:text-accent first-letter:mr-2 first-letter:float-left line-clamp-6">
                    {t(activeEp.textKey)}
                  </p>
                </div>

                <div className="text-center pt-4">
                  <p className="text-[10px] font-black text-accent italic uppercase tracking-[0.2em]">
                    {t('living_story_quote')}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="h-[500px] flex flex-col items-center justify-center text-center space-y-4 bg-white/40 rounded-3xl border-2 border-dashed border-primary/10 p-12">
              <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mb-4">
                <Music className="h-12 w-12 text-primary/20" />
              </div>
              <h2 className="text-2xl font-black font-headline text-primary uppercase tracking-tight">{t('select_episode_prompt')}</h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                {t('select_episode_desc')}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-secondary/30 pb-4">
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Music className="h-5 w-5 text-accent" />
                {t('latest_episodes')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[600px] overflow-y-auto">
                {categories.map(cat => (
                  <div key={cat.key} className="space-y-1">
                    <div className="px-4 py-2 bg-secondary/10 flex items-center gap-2">
                      <cat.icon className={cn("h-3 w-3", cat.color)} />
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary/60">{cat.label}</span>
                    </div>
                    <div className="divide-y border-b">
                      {EPISODES.filter(e => e.category === cat.key).map((ep) => {
                        const isUnlocked = unlockedStoryIds.includes(ep.id);
                        const isCompleted = completedStoryIds.includes(ep.id);
                        return (
                          <button
                            key={ep.id}
                            className={cn(
                              "w-full text-left p-4 flex gap-4 transition-all hover:bg-secondary/30 group",
                              activeEpId === ep.id && "bg-accent/5 ring-1 ring-inset ring-accent/20",
                              !isUnlocked && "opacity-60 grayscale cursor-not-allowed bg-secondary/5"
                            )}
                            onClick={() => handleSelectEpisode(ep.id)}
                          >
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-sm">
                              <Image src={ep.image} alt={t(ep.titleKey)} fill className="object-cover" />
                              {!isUnlocked && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                                  <Lock className="text-white h-4 w-4" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0 space-y-1">
                              <h4 className={cn(
                                "text-sm font-bold truncate transition-colors",
                                activeEpId === ep.id ? "text-accent" : "text-primary"
                              )}>
                                {t(ep.titleKey)}
                              </h4>
                              <p className="text-[10px] text-muted-foreground truncate">{t(ep.subtitleKey)}</p>
                              <div className="flex items-center gap-2 pt-1">
                                 <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t(ep.durationKey)}</span>
                                 {isCompleted && <Badge variant="outline" className="text-[8px] h-4 py-0 border-green-200 text-green-700 bg-green-50">Completed</Badge>}
                                 {!isUnlocked && <Badge variant="secondary" className="text-[8px] h-4 py-0 bg-white/50 text-muted-foreground border-none">Locked</Badge>}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className={cn(
            "border-none shadow-sm p-6 relative overflow-hidden transition-all",
            completedStoryIds.length >= 3 ? "bg-accent text-white" : "bg-primary text-white"
          )}>
            <div className="absolute right-[-10%] top-[-10%] opacity-10 rotate-12">
              <Award className="h-24 w-24" />
            </div>
            <div className="relative z-10 space-y-4">
               <div className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-white/10 rounded-lg">
                     {completedStoryIds.length >= 3 ? <ShieldCheck className="h-5 w-5 text-white" /> : <Music className="h-5 w-5 text-accent" />}
                   </div>
                   <div>
                     <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">{t('collector_rank')}</p>
                     <p className="text-lg font-black font-headline">
                       {completedStoryIds.length >= 3 ? 'Grand Legend' : 'History Seeker'}
                     </p>
                   </div>
                 </div>
                 {completedStoryIds.length >= 3 && <Crown className="h-6 w-6 text-white animate-bounce" />}
               </div>
               
               {completedStoryIds.length < 3 ? (
                 <div className="space-y-3">
                   <div className="flex justify-between text-[10px] font-bold">
                     <span>🔓 {completedStoryIds.length} / 3 {t('story_player_title')}</span>
                     <span>{Math.floor((completedStoryIds.length / 3) * 100)}%</span>
                   </div>
                   <Progress value={(completedStoryIds.length / 3) * 100} className="h-2 bg-white/10" />
                   <p className="text-[10px] italic text-white/70 pt-1 text-center font-medium">
                     {t('unlock_required')}
                   </p>
                 </div>
               ) : (
                 <div className="bg-white/20 p-3 rounded-lg border border-white/30 animate-pulse text-center">
                   <p className="text-xs font-bold uppercase tracking-widest">{t('premium_access')}</p>
                 </div>
               )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

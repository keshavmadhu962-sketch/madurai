
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { 
  AlertCircle, 
  Recycle, 
  Store, 
  Music, 
  Droplets, 
  ArrowRight, 
  TrendingUp, 
  Leaf, 
  Bot,
  Sparkles,
  Award
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { VolunteerSection } from "@/components/volunteer-section"
import { useLanguage } from "@/context/language-context"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import Image from "next/image"

export default function Home() {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = React.useState(0);

  const slides = React.useMemo(() => {
    const ids = [
      'hero-nature-meenakshi',
      'hero-nature-agriculture',
      'hero-nature-vaigai',
      'hero-nature-palms',
      'hero-nature-palace'
    ];
    return ids.map(id => PlaceHolderImages.find(img => img.id === id)).filter(Boolean);
  }, []);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const stats = [
    { label: "Active Complaints", value: "342", icon: AlertCircle, trend: "-12%" },
    { label: "Waste Diverted", value: "1,240kg", icon: Leaf, trend: "+24%" },
    { label: "Green Points", value: "1,240", icon: Sparkles, trend: "+450" },
    { label: "Heritage Clean", value: "12/20", icon: Music, trend: "+2" },
  ]

  const modules = [
    {
      title: t('mod_complaints_title'),
      description: "Report civic issues with AI-powered forensic verification.",
      icon: AlertCircle,
      color: "bg-primary",
      href: "/complaints",
      cta: "Report Issue"
    },
    {
      title: t('mod_recycle_title'),
      description: "AI-powered waste classification and schedules.",
      icon: Recycle,
      color: "bg-primary",
      href: "/recycle",
      cta: "Manage Waste"
    },
    {
      title: "Poo-Chakram Marketplace",
      description: "Exchange organic waste with local farmers in our circular platform.",
      icon: Store,
      color: "bg-primary",
      href: "/marketplace",
      cta: "Trade Waste"
    },
    {
      title: "Kadhai Solli (Heritage)",
      description: "Unlock historical audio stories by participating in cleaning drives.",
      icon: Music,
      color: "bg-primary",
      href: "/kadhai-solli",
      cta: "Explore Heritage"
    },
    {
      title: "Toilet Monitor",
      description: "Rate and report public toilet cleanliness for hygiene.",
      icon: Droplets,
      color: "bg-primary",
      href: "/toilets",
      cta: "Monitor Hygiene"
    },
    {
      title: "CivicAI Assistant",
      description: "Talk to our intelligent bot for guidance and growth support.",
      icon: Bot,
      color: "bg-accent",
      href: "/assistant",
      cta: "Chat Now"
    }
  ]

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700">
      
      <section className="relative min-h-[85vh] w-full overflow-hidden rounded-3xl shadow-2xl bg-black">
        {slides.map((slide, index) => (
          <div 
            key={slide?.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 ease-in-out",
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            )}
          >
            {slide && (
              <Image 
                src={slide.imageUrl}
                alt={slide.description}
                fill
                priority={index === 0}
                className="object-cover"
                data-ai-hint={slide.imageHint}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/60" />
          </div>
        ))}

        <div className="relative z-20 flex flex-col items-center justify-center text-center min-h-[85vh] px-6 py-12 space-y-8 animate-in fade-in slide-in-from-top-10 duration-1000">
          <span className="bg-yellow-600/80 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-2 border border-white/10">
            <Sparkles className="h-3 w-3" /> {t('app_subtitle')}
          </span>

          <h1 className="text-white text-5xl lg:text-8xl font-black font-headline leading-[0.9] tracking-tighter uppercase drop-shadow-2xl">
            {t('hero_title')}
          </h1>

          <p className="text-gray-100 max-w-2xl text-lg lg:text-xl font-semibold drop-shadow-md leading-relaxed">
            {t('hero_subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row gap-5 justify-center pt-4">
            <Button asChild size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-white font-black px-10 h-14 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 text-sm uppercase tracking-widest border-4 border-white/10">
              <Link href="/kadhai-solli">
                <Music className="mr-2 h-5 w-5" /> START LISTENING
              </Link>
            </Button>
            
            <Button asChild size="lg" className="bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-white/20 text-white px-10 h-14 rounded-full font-black uppercase tracking-widest text-sm shadow-2xl transition-all hover:scale-105 active:scale-95">
              <Link href="/complaints">
                REPORT ISSUE
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm bg-white hover:shadow-md transition-shadow">
            <CardContent className="p-4 flex flex-col gap-1">
              <div className="flex items-center justify-between text-muted-foreground mb-2">
                <stat.icon className="h-4 w-4" />
                <span className={cn(
                  "text-[10px] font-bold px-2 py-0.5 rounded-full",
                  stat.trend.startsWith('+') ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                )}>
                  {stat.trend}
                </span>
              </div>
              <p className="text-2xl font-bold text-primary">{stat.value}</p>
              <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold font-headline text-primary uppercase tracking-tight">Active Modules</h3>
          <Button asChild variant="ghost" size="sm" className="text-accent font-bold">
            <Link href="/rewards">
              View My Rewards <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module) => (
            <Card key={module.title} className="group hover:ring-2 hover:ring-accent/20 transition-all border-none shadow-sm overflow-hidden bg-white">
              <CardHeader className="p-6">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", module.color)}>
                  <module.icon className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-lg font-bold text-primary font-headline">{module.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                  {module.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <Button asChild className="w-full bg-primary hover:bg-primary/90 text-white font-medium">
                  <Link href={module.href}>
                    {module.cta}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="text-xl font-bold font-headline text-primary flex items-center gap-2">
              <Award className="h-5 w-5 text-accent" />
              Contributor Leaderboard
            </CardTitle>
            <CardDescription>Top contributors helping Clean Madurai achieve sustainability.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {[
              { ward: "Ward 42 - Anna Nagar", score: 92, rank: 1 },
              { ward: "Ward 12 - Madurai Main", score: 88, rank: 2 },
              { ward: "Ward 55 - K.K. Nagar", score: 84, rank: 3 },
              { ward: "Ward 08 - Sellur", score: 76, rank: 4 },
            ].map((item) => (
              <div key={item.ward} className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="flex items-center gap-2">
                    <span className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-white font-bold",
                      item.rank === 1 ? "bg-accent" : "bg-primary/40"
                    )}>
                      {item.rank}
                    </span>
                    {item.ward}
                  </span>
                  <span className="text-primary font-bold">{item.score}% Impact</span>
                </div>
                <Progress value={item.score} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <VolunteerSection />
      </section>
    </div>
  )
}

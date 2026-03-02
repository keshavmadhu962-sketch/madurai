
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Award, TrendingUp, Users, ChevronRight, Zap, Activity, ShieldCheck, TreeDeciduous, Sprout, Leaf } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/context/language-context"
import { cn } from "@/lib/utils"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import Image from "next/image"

export default function RewardsPage() {
  const { t } = useLanguage();
  
  // Simulated State for Production Prototype
  const greenPoints = 1240;
  const reputationScore = 84;
  
  const activities = [
    { type: "Civic Reporting", reward: "+50 Points", date: "Today", icon: Activity, color: "text-blue-500" },
    { type: "Waste Segregation", reward: "+20 Points", date: "Yesterday", icon: Zap, color: "text-green-500" },
    { type: "Community Drive", reward: "+150 Points", date: "2 days ago", icon: Users, color: "text-amber-500" },
  ];

  // Forest Legacy Rewards System
  const treeRewards = [
    { id: 'reward-neem', name: 'Neem Tree', threshold: 500, desc: 'A resilient giant for Madurai streets. Known for its medicinal value and cooling shade.' },
    { id: 'reward-banyan', name: 'Banyan Tree', threshold: 1000, desc: 'The king of stability. A symbol of longevity and community in Madurai.' },
    { id: 'reward-pine', name: 'Pine Tree', threshold: 1200, desc: 'A majestic forest icon representing vertical growth and resilience.' },
    { id: 'reward-teak', name: 'Teak Tree', threshold: 2500, desc: 'Legendary impact and solid growth. A premium addition to your forest legacy.' },
    { id: 'reward-mahogany', name: 'Mahogany Tree', threshold: 5000, desc: 'The ultimate symbol of ecological heritage and deep carbon capture.' },
    { id: 'reward-mango', name: 'Mango Tree', threshold: 7500, desc: 'A symbol of prosperity and the sweet fruits of civic labor.' },
    { id: 'reward-coconut', name: 'Coconut Tree', threshold: 10000, desc: 'The versatile lifeline, providing shade and resources for generations.' },
  ];

  const getTreeImage = (id: string) => {
    return PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';
  };

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="space-y-2 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-black font-headline text-primary tracking-tight">Forest Legacy</h1>
        <p className="text-muted-foreground">Every contribution helps grow a greener Madurai. Turn your impact points into a majestic forest.</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-xl bg-primary text-white overflow-hidden relative">
            <div className="absolute right-[-10%] top-[-10%] opacity-10">
              <Award className="h-48 w-48" />
            </div>
            <CardContent className="p-8 space-y-6 relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-primary-foreground/60">Current Impact Points</p>
                <p className="text-5xl font-black font-headline text-accent">{greenPoints.toLocaleString()}</p>
              </div>
              
              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-primary-foreground/60">
                    <span>{t('reputation_score')}</span>
                    <span>{reputationScore}/100</span>
                  </div>
                  <Progress value={reputationScore} className="h-2 bg-white/10" />
                </div>
                <p className="text-xs text-primary-foreground/70 italic">
                  You are in the top 12% of contributors in Madurai!
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-accent" />
                Impact Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-secondary/30 rounded-xl text-center">
                  <p className="text-xl font-black text-primary">14</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Reports</p>
                </div>
                <div className="p-4 bg-secondary/30 rounded-xl text-center">
                  <p className="text-xl font-black text-primary">120kg</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Waste</p>
                </div>
              </div>
              <Button variant="outline" className="w-full font-bold">View Full Report</Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold font-headline text-primary uppercase tracking-tight">Your Virtual Nursery</h3>
              <Badge variant="outline" className="text-accent border-accent font-black uppercase tracking-widest text-[10px]">Tree Rewards</Badge>
            </div>
            
            <div className="grid gap-6">
              {treeRewards.map((tree) => {
                const isEarned = greenPoints >= tree.threshold;
                const progress = Math.min((greenPoints / tree.threshold) * 100, 100);
                
                return (
                  <Card key={tree.id} className={cn(
                    "border-none shadow-sm transition-all overflow-hidden",
                    isEarned ? "bg-white ring-2 ring-green-500/20" : "bg-white opacity-70"
                  )}>
                    <CardContent className="p-0 flex flex-col md:flex-row items-stretch">
                      <div className="relative w-full md:w-48 aspect-video md:aspect-auto">
                        <Image 
                          src={getTreeImage(tree.id)} 
                          alt={tree.name}
                          fill
                          className={cn("object-cover", !isEarned && "grayscale opacity-50")}
                        />
                        {!isEarned && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                            <TreeDeciduous className="h-10 w-10 text-white/50" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 p-6 space-y-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-lg font-black text-primary uppercase tracking-tight">{tree.name}</h4>
                            <p className="text-xs text-muted-foreground leading-relaxed">{tree.desc}</p>
                          </div>
                          {isEarned ? (
                            <Badge className="bg-green-500 text-white border-none text-[8px] h-5 px-3">PLANTED</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[8px] h-5 px-3 uppercase">{tree.threshold} PTS REQ.</Badge>
                          )}
                        </div>

                        {!isEarned && (
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                              <span>Growth Progress</span>
                              <span>{Math.floor(progress)}%</span>
                            </div>
                            <Progress value={progress} className="h-1.5 bg-secondary" />
                          </div>
                        )}

                        {isEarned && (
                          <div className="flex items-center gap-2 text-green-600 font-bold text-xs bg-green-50 p-2 rounded-lg border border-green-100">
                            <ShieldCheck className="h-4 w-4" />
                            <span>This tree is active in your virtual forest and contributing to city shade.</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold font-headline text-primary">Contribution Logs</h3>
            <div className="space-y-3">
              {activities.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-5 bg-white rounded-2xl shadow-sm border border-primary/5 hover:bg-secondary/20 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={cn("w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform", item.color)}>
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div>
                       <p className="text-sm font-black text-primary tracking-tight">{item.type}</p>
                       <p className="text-[10px] text-muted-foreground font-bold uppercase">{item.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-green-600 uppercase tracking-tighter">{item.reward}</p>
                    <p className="text-[9px] text-muted-foreground italic">Points Logged</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useLanguage } from '@/context/language-context';

interface EcoGrowthVisualProps {
  progress: number; // 0 to 100
  className?: string;
  showLabel?: boolean;
}

export function EcoGrowthVisual({ progress, className, showLabel = true }: EcoGrowthVisualProps) {
  const { t } = useLanguage();

  const getStage = () => {
    if (progress <= 20) return { key: 'stage_seed', img: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', hint: 'soil seed' };
    if (progress <= 40) return { key: 'stage_sprout', img: 'https://images.unsplash.com/photo-1416870262648-255f5f5c69ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', hint: 'plant sprout' };
    if (progress <= 60) return { key: 'stage_plant', img: 'https://images.unsplash.com/photo-1530836361253-9d55371b401c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', hint: 'young plant' };
    if (progress <= 85) return { key: 'stage_tree', img: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', hint: 'forest tree' };
    return { key: 'stage_full', img: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800', hint: 'large banyan' };
  };

  const stage = getStage();

  return (
    <div className={cn("relative flex flex-col items-center gap-4", className)}>
      <div className="relative w-full aspect-square max-w-[300px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white group">
        <Image
          src={stage.img}
          alt={t(stage.key)}
          fill
          className="object-cover transition-transform duration-1000 group-hover:scale-110"
          data-ai-hint={stage.hint}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-400 transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
      
      {showLabel && (
        <div className="text-center animate-in fade-in slide-in-from-bottom-2 duration-500">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-1">Current Evolution</p>
          <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">{t(stage.key)}</h3>
          <p className="text-sm font-bold text-green-600">{progress}% Growth Mature</p>
        </div>
      )}
    </div>
  );
}

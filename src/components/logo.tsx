
import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: 'light' | 'dark';
}

export function Logo({ className, showText = true, variant = 'dark' }: LogoProps) {
  const primaryColor = variant === 'dark' ? 'hsl(var(--primary))' : 'white';
  const accentColor = 'hsl(var(--accent))';

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative flex items-center justify-center h-12 w-12 shrink-0">
        {/* Logo SVG */}
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Background circle decorative */}
          <circle cx="50" cy="50" r="48" fill={primaryColor} fillOpacity="0.05" />
          
          {/* The Circular 360 Arc */}
          <path
            d="M85 50 C 85 69.33 69.33 85 50 85 C 30.67 85 15 69.33 15 50 C 15 30.67 30.67 15 50 15"
            stroke={accentColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
          
          {/* Arrow head for the circle loop */}
          <path
            d="M48 5 L 60 15 L 48 25 Z"
            fill={accentColor}
          />

          {/* Temple Gopuram Silhouette */}
          <path
            d="M50 25 L 44 33 L 56 33 Z"
            fill={primaryColor}
          />
          <path
            d="M42 35 L 58 35 L 60 45 L 40 45 Z"
            fill={primaryColor}
          />
          <path
            d="M38 47 L 62 47 L 64 59 L 36 59 Z"
            fill={primaryColor}
          />
          <path
            d="M34 61 L 66 61 L 68 75 L 32 75 Z"
            fill={primaryColor}
          />
          <path
            d="M30 77 L 70 77 L 72 88 L 28 88 Z"
            fill={primaryColor}
          />

          {/* Central Point of impact */}
          <circle cx="50" cy="50" r="4" fill={accentColor} />
        </svg>
      </div>
      
      {showText && (
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1">
            <span className={cn("font-black text-xl tracking-tighter uppercase", variant === 'dark' ? "text-primary" : "text-white")}>
              MADURAI
            </span>
            <span className="font-black text-2xl tracking-tighter text-accent">
              360
            </span>
          </div>
          <span className={cn("text-[8px] font-bold tracking-[0.3em] uppercase opacity-70", variant === 'dark' ? "text-muted-foreground" : "text-white/80")}>
            CLEAN CITY INITIATIVE
          </span>
        </div>
      )}
    </div>
  );
}

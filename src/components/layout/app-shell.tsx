"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  Home, 
  AlertCircle, 
  Recycle, 
  Store, 
  Music, 
  Droplets, 
  BarChart3, 
  Award, 
  Menu,
  X,
  MapPin,
  Bot,
  Map as MapIcon,
  Globe,
  Settings,
  TrendingUp
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Logo } from "@/components/logo"
import { useUser } from "@/firebase"
import { useLocation } from "@/hooks/use-location"
import { useLanguage } from "@/context/language-context"
import { 
  Dialog, 
  DialogContent, 
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"

const navigationKeys = [
  { name: "Home", href: "/", icon: Home, tKey: "nav_home" },
  { name: "Complaints", href: "/complaints", icon: AlertCircle, tKey: "nav_complaints" },
  { name: "Recycle", href: "/recycle", icon: Recycle, tKey: "nav_recycle" },
  { name: "Marketplace", href: "/marketplace", icon: Store, tKey: "nav_marketplace" },
  { name: "Heritage", href: "/kadhai-solli", icon: Music, tKey: "nav_heritage" },
  { name: "Public Toilets", href: "/toilets", icon: Droplets, tKey: "nav_toilets" },
  { name: "Analytics", href: "/analytics", icon: BarChart3, tKey: "nav_analytics" },
  { name: "Rewards", href: "/rewards", icon: Award, tKey: "nav_rewards" },
  { name: "Assistant", href: "/assistant", icon: Bot, tKey: "nav_assistant" },
  { name: "Settings", href: "/settings", icon: Settings, tKey: "nav_settings" },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false)
  const [scrollProgress, setScrollProgress] = React.useState(0)
  const pathname = usePathname()
  const location = useLocation()
  const { user, isUserLoading } = useUser()
  const { t, language } = useLanguage()

  // Simulated points state for demo
  const greenPoints = 1240;
  const reputation = 84;

  React.useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0
      setScrollProgress(progress)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const langNames = {
    en: 'English',
    ta: 'தமிழ்',
    hi: 'हिंदी'
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <div className="fixed top-0 left-0 right-0 h-1 z-[100] bg-secondary">
        <div 
          className="h-full bg-accent transition-all duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <aside className="hidden lg:flex w-64 flex-col bg-primary text-primary-foreground border-r border-primary/20 sticky top-0 h-screen">
        <div className="p-6 text-center">
          <Link href="/">
            <Logo variant="light" />
          </Link>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navigationKeys.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                pathname === item.href
                  ? "bg-accent text-accent-foreground"
                  : "text-primary-foreground/70 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="mr-3 h-5 w-5 text-accent" aria-hidden="true" />
              {t(item.tKey)}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-primary/10">
          <div className="bg-primary-foreground/10 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-primary-foreground/60 uppercase font-black tracking-widest">{t('total_points')}</p>
              <TrendingUp className="h-3 w-3 text-accent" />
            </div>
            <div className="space-y-1">
              <p className="text-xl font-black text-white">{greenPoints.toLocaleString()}</p>
              <Progress value={reputation} className="h-1 bg-white/10" />
            </div>
            <p className="text-[9px] text-accent font-bold italic">{t('reputation_score')}: {reputation}%</p>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b flex items-center justify-between px-4 lg:px-8 h-16">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </Button>
            <div className="lg:hidden">
              <Link href="/">
                <Logo showText={false} />
              </Link>
            </div>
            <div className="hidden lg:flex flex-col">
              <h1 className="text-sm font-bold font-headline leading-none text-primary uppercase tracking-tighter text-nowrap">{t('app_title')}</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">{t('app_subtitle')}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <Button asChild variant="ghost" size="sm" className="h-9 px-2 md:px-3 flex items-center gap-2 border border-primary/5 hover:bg-secondary">
              <Link href="/settings">
                <Globe className="h-4 w-4 text-accent" />
                <span className="hidden sm:inline text-xs font-bold uppercase tracking-tighter">{langNames[language]}</span>
                <Settings className="h-3 w-3 opacity-50" />
              </Link>
            </Button>

            <div className={cn(
              "hidden sm:flex flex-col items-start px-4 py-1.5 rounded-xl border transition-all duration-300",
              location.status === 'OUTSIDE_ZONE' ? "bg-red-50 border-red-200" : "bg-secondary/50 border-primary/5"
            )}>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" />
                <span className={cn(
                  "text-xs font-bold font-headline",
                  location.status === 'OUTSIDE_ZONE' ? "text-red-700" : "text-primary"
                )}>
                  {location.status === 'OUTSIDE_ZONE' ? t('outside_limits') : 
                   `${t('ward_label')} ${location.wardNumber || '--'}, ${location.areaName || 'Madurai'}`}
                </span>
              </div>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full border-primary/10 h-8 w-8 md:h-10 md:w-10">
                  <MapIcon className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl p-0 h-[80vh] flex flex-col border-none">
                <DialogHeader className="sr-only">
                  <DialogTitle>Live GIS Feed</DialogTitle>
                  <DialogDescription>Interactive map showing live civic data for Madurai city.</DialogDescription>
                </DialogHeader>
                <div className="flex-1 relative bg-secondary overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Live GIS Feed</p>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <div className="flex items-center gap-2">
              {isUserLoading ? (
                <div className="w-8 h-8 rounded-full bg-secondary animate-pulse" />
              ) : (
                <Badge variant="outline" className="hidden md:flex bg-secondary/30">
                  {user?.isAnonymous ? 'Guest' : 'Member'}
                </Badge>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 pb-20 lg:pb-0">
          {children}
        </main>
      </div>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3 px-2 z-50">
        {navigationKeys.slice(0, 4).map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1",
              pathname === item.href ? "text-primary font-bold" : "text-muted-foreground"
            )}
          >
            <item.icon className="h-5 w-5" />
            <span className="text-[10px]">{t(item.tKey)}</span>
          </Link>
        ))}
      </nav>

      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div 
            className="w-64 h-full bg-primary text-primary-foreground p-6 animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-8">
              <Logo variant="light" />
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>
            <nav className="space-y-4">
              {navigationKeys.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 p-2 rounded-md font-medium",
                    pathname === item.href ? "bg-accent text-accent-foreground" : "hover:bg-white/10"
                  )}
                >
                  <item.icon className="h-5 w-5 text-accent" />
                  {t(item.tKey)}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </div>
  )
}

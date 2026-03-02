
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Droplets, QrCode, Star, AlertTriangle, MapPin, Search, ThumbsUp, Music, X, Pause, Play, Sparkles, Loader2, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { generateAudioStory, type AudioStoryGenerationOutput } from "@/ai/flows/ai-audio-story-generation"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { useFirestore, useUser, addDocumentNonBlocking } from "@/firebase"
import { collection, serverTimestamp } from "firebase/firestore"
import { useLocation } from "@/hooks/use-location"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

const FACILITIES = [
  { name: "Madurai Junction East Gate", rating: 4.2, status: "Very Clean", lastUpdate: "10m ago", address: "Opposite Booking Office" },
  { name: "Periyar Bus Stand - Zone A", rating: 2.5, status: "Needs Attention", lastUpdate: "1h ago", address: "Next to Platform 4" },
  { name: "Gandhi Museum Park", rating: 4.8, status: "Excellent", lastUpdate: "Just now", address: "South Entrance Area" },
];

export default function ToiletsPage() {
  const { toast } = useToast()
  const { user } = useUser()
  const firestore = useFirestore()
  const location = useLocation()

  const [rating, setRating] = React.useState([3])
  const [isScanning, setIsScanning] = React.useState(false)
  const [isVerifying, setIsVerifying] = React.useState(false)
  const [currentStory, setCurrentStory] = React.useState<AudioStoryGenerationOutput | null>(null)
  const [showCinematic, setShowCinematic] = React.useState(false)
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [selectedFacility, setSelectedFacility] = React.useState<string>("")
  
  // Success Overlay State
  const [successOverlay, setSuccessOverlay] = React.useState<{ show: boolean; text: string }>({ show: false, text: "" })

  // Urgent modal state
  const [isUrgentModalOpen, setIsUrgentModalOpen] = React.useState(false)
  const [urgentDescription, setUrgentDescription] = React.useState("")
  const [isSubmittingUrgent, setIsSubmittingUrgent] = React.useState(false)
  const [isSubmittingFeedback, setIsSubmittingFeedback] = React.useState(false)

  const audioRef = React.useRef<HTMLAudioElement | null>(null)

  const triggerSuccess = (text: string) => {
    setSuccessOverlay({ show: true, text });
    setTimeout(() => setSuccessOverlay({ show: false, text: "" }), 2000);
  }

  const handleListenGuide = async (name: string) => {
    setIsVerifying(true)
    try {
      const story = await generateAudioStory({
        locationName: name,
        userLanguage: "English",
        historicalPeriod: "Modern Madurai",
        monumentType: "Public Utility",
        userName: "Citizen",
        rewardPoints: 20
      })
      setCurrentStory(story)
      setShowCinematic(true)
      toast({ title: "Site Insight Ready", description: "Audio guide about the facility history loaded." })
    } catch (error) {
      toast({ title: "Error", description: "Failed to load site narration.", variant: "destructive" })
    } finally {
      setIsVerifying(false)
    }
  }

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const handleScanSimulation = () => {
    setIsScanning(true)
    // Restored: Time padding for QR scan feel
    setTimeout(() => {
      const randomFacility = FACILITIES[Math.floor(Math.random() * FACILITIES.length)]
      setSelectedFacility(randomFacility.name)
      setIsScanning(false)
      toast({
        title: "Scan Successful",
        description: `Linked to ${randomFacility.name}`,
      })
    }, 800)
  }

  const handleSubmitFeedback = () => {
    if (!firestore || !user) return;

    if (!selectedFacility) {
      toast({
        title: "Facility Required",
        description: "Please select a facility by scanning or from the list before submitting feedback.",
        variant: "destructive",
      })
      return;
    }
    
    setIsSubmittingFeedback(true)
    
    const feedbackRef = collection(firestore, "toiletFeedback")
    addDocumentNonBlocking(feedbackRef, {
      facilityName: selectedFacility,
      rating: rating[0],
      userId: user.uid,
      timestamp: serverTimestamp(),
    })

    // Restored: Time padding for professional feel
    setTimeout(() => {
      setIsSubmittingFeedback(false)
      triggerSuccess("Feedback Accepted!");
      setSelectedFacility("")
      setRating([3])
    }, 1200)
  }

  const handleReportUrgent = () => {
    if (!firestore || !user) return;

    if (!selectedFacility) {
      toast({ 
        title: "Facility Required", 
        description: "Please select a facility before reporting an urgent issue.", 
        variant: "destructive" 
      })
      return;
    }

    if (!urgentDescription.trim()) {
      toast({ 
        title: "Description Required", 
        description: "Please fill description.", 
        variant: "destructive" 
      })
      return;
    }

    setIsSubmittingUrgent(true)
    
    const urgentRef = collection(firestore, "toiletUrgentReports")
    addDocumentNonBlocking(urgentRef, {
      facilityName: selectedFacility,
      description: urgentDescription,
      userLocation: {
        ward: location.wardNumber || "Unknown",
        area: location.areaName || "Detecting..."
      },
      userId: user.uid,
      timestamp: serverTimestamp(),
    })

    // Restored: Time padding for professional feel
    setTimeout(() => {
      setIsSubmittingUrgent(false)
      setIsUrgentModalOpen(false)
      setUrgentDescription("")
      setSelectedFacility("")
      setRating([3])
      triggerSuccess("Accepted");
    }, 1500)
  }

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 relative">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold font-headline text-primary">Toilet Cleanliness Monitor</h1>
        <p className="text-muted-foreground">Ensuring dignity and hygiene through transparency and real-time monitoring.</p>
      </header>

      {/* Success Overlay - Center visual notification */}
      {successOverlay.show && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="relative bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4 animate-in zoom-in duration-300 border border-primary/10">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <p className="text-2xl font-black font-headline text-primary uppercase tracking-tight">{successOverlay.text}</p>
            <div className="px-4 py-1.5 bg-secondary rounded-full border border-primary/5">
               <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest flex items-center gap-2">
                 <MapPin className="h-3 w-3 text-accent" />
                 Location: Ward {location.wardNumber || "--"}, {location.areaName || "Madurai"}
               </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-sm bg-white sticky top-24">
            <CardHeader className="bg-accent text-white rounded-t-lg">
              <CardTitle className="text-lg font-headline">Rate a Facility</CardTitle>
              <CardDescription className="text-white/80">Scan the QR code inside the toilet to rate.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div 
                className={cn(
                  "aspect-square bg-secondary border-2 border-dashed border-primary/10 rounded-xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-secondary/80 transition-colors",
                  isScanning && "animate-pulse"
                )}
                onClick={handleScanSimulation}
              >
                {isScanning ? (
                  <div className="text-center p-4">
                     <QrCode className="h-16 w-16 text-primary mx-auto mb-2" />
                     <p className="text-sm font-bold text-primary">Camera Active...</p>
                  </div>
                ) : (
                  <>
                    <QrCode className="h-16 w-16 text-primary/30" />
                    <Button variant="outline" size="sm" className="font-bold border-primary text-primary">Scan QR Code</Button>
                  </>
                )}
              </div>

              <div className="space-y-4 pt-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                    <span>Facility</span>
                    <span className="text-primary truncate max-w-[120px]">{selectedFacility || "None Selected"}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-primary">
                    <span>Cleanliness Level</span>
                    <span>{rating}/5</span>
                  </div>
                  <Slider value={rating} onValueChange={setRating} max={5} step={1} />
                </div>
                
                <Button 
                  className="w-full bg-primary text-white font-bold h-12 shadow-lg transition-all active:scale-95 hover:bg-primary/90"
                  onClick={handleSubmitFeedback}
                  disabled={isSubmittingFeedback || isScanning}
                >
                  {isSubmittingFeedback ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <ThumbsUp className="h-5 w-5 mr-2" />}
                  Submit Feedback / Report
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full text-red-600 font-bold gap-2 hover:bg-red-50"
                  onClick={() => setIsUrgentModalOpen(true)}
                >
                  <AlertTriangle className="h-4 w-4" /> Report Urgent Issue
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold font-headline text-primary">Nearby Facilities</h3>
            <div className="relative w-48">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Find toilet..." className="pl-8 h-9 text-xs" />
            </div>
          </div>

          <div className="grid gap-4">
            {FACILITIES.map((toilet, i) => (
              <Card key={i} className={cn(
                "border-none shadow-sm hover:ring-2 hover:ring-accent/10 transition-all bg-white",
                selectedFacility === toilet.name && "ring-2 ring-primary/20"
              )}>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                        toilet.rating >= 4 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      )}>
                        <Droplets className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-primary">{toilet.name}</h4>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {toilet.address}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <Badge variant="secondary" className="text-[10px] bg-secondary/50">{toilet.status}</Badge>
                          <span className="text-[10px] text-muted-foreground">Updated {toilet.lastUpdate}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                      <div className="flex items-center gap-1 text-accent font-bold">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="text-lg">{toilet.rating}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-[10px] h-7 gap-1 font-bold text-muted-foreground hover:text-primary"
                          onClick={() => setSelectedFacility(toilet.name)}
                        >
                          Select
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-[10px] h-7 gap-1 font-bold text-primary"
                          onClick={() => handleListenGuide(toilet.name)}
                          disabled={isVerifying}
                        >
                          {isVerifying ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Music className="h-3 w-3" /> Listen Site Info</>}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Urgent Issue Dialog */}
      <Dialog open={isUrgentModalOpen} onOpenChange={setIsUrgentModalOpen}>
        <DialogContent className="max-w-md border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold font-headline text-red-600 flex items-center gap-2">
              <AlertTriangle className="h-6 w-6" /> Report Urgent Issue
            </DialogTitle>
            <DialogDescription>
              Reporting for: <strong>{selectedFacility || "No facility selected"}</strong>. Describe the issue (e.g. water leakage, no electricity, extreme lack of hygiene).
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="urgent-desc" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Issue Description</Label>
              <Textarea 
                id="urgent-desc"
                placeholder="Describe the issue in detail..."
                className="min-h-[120px] focus-visible:ring-red-500"
                value={urgentDescription}
                onChange={(e) => setUrgentDescription(e.target.value)}
              />
            </div>
            <div className="p-3 bg-red-50 rounded-lg border border-red-100">
               <p className="text-[10px] text-red-700 font-bold uppercase tracking-widest flex items-center gap-2">
                 <MapPin className="h-3 w-3" />
                 Auto-Tagging Location: {location.areaName || "Detecting..."}
               </p>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsUrgentModalOpen(false)}>Cancel</Button>
            <Button 
              className="bg-red-600 hover:bg-red-700 text-white font-bold transition-all active:scale-95" 
              onClick={handleReportUrgent}
              disabled={isSubmittingUrgent}
            >
              {isSubmittingUrgent ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
              Submit Urgent Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cinematic Overlay */}
      {showCinematic && currentStory && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-6 text-white animate-in fade-in duration-700">
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-6 right-6 text-white hover:bg-white/10"
            onClick={() => {
              setShowCinematic(false);
              if(audioRef.current) audioRef.current.pause();
              setIsPlaying(false);
            }}
          >
            <X className="h-8 w-8" />
          </Button>

          <div className="max-w-3xl w-full space-y-12 text-center">
            <div className="space-y-4">
              <Badge className="bg-primary text-white border-none px-4 py-1 text-xs uppercase tracking-widest flex items-center gap-2 mx-auto w-fit">
                <Sparkles className="h-3 w-3" /> Live Site Insight
              </Badge>
              <h2 className="text-4xl md:text-5xl font-black font-headline tracking-tighter text-accent uppercase">{currentStory.title}</h2>
            </div>

            <div className="relative aspect-video w-full max-w-lg mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/10">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Button 
                  size="icon" 
                  className="w-20 h-20 rounded-full bg-accent text-white hover:bg-accent/90 shadow-2xl"
                  onClick={togglePlay}
                >
                  {isPlaying ? <Pause className="h-10 w-10" /> : <Play className="h-10 w-10 ml-1" />}
                </Button>
              </div>
            </div>

            <div className="space-y-6">
              <p className="text-lg md:text-xl font-medium leading-relaxed text-white/80 max-h-48 overflow-y-auto px-4 custom-scrollbar">
                {currentStory.narrationScript}
              </p>
              <p className="text-accent font-bold italic">"{currentStory.closingMessage}"</p>
            </div>
          </div>

          <audio 
            ref={audioRef} 
            src={currentStory.audioDataUri} 
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)} 
            autoPlay
            className="hidden"
          />
        </div>
      )}
    </div>
  )
}

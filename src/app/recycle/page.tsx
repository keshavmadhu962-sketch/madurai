"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { 
  Camera, 
  Recycle, 
  Bell, 
  Info, 
  Loader2, 
  Sparkles, 
  AlertCircle, 
  RefreshCcw, 
  CheckCircle2, 
  Leaf, 
  ArrowRight,
  Share2
} from "lucide-react"
import { aiWasteClassification, type AiWasteClassificationOutput } from "@/ai/flows/ai-waste-classification-flow"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/context/language-context"

export default function RecyclePage() {
  const { toast } = useToast()
  const router = useRouter()
  const { t } = useLanguage()

  const [isScanning, setIsScanning] = React.useState(false)
  const [photo, setPhoto] = React.useState<string | null>(null)
  const [result, setResult] = React.useState<AiWasteClassificationOutput | null>(null)
  const [isLogging, setIsLogging] = React.useState(false)

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhoto(reader.result as string)
        setResult(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleScan = async () => {
    if (!photo) return;
    
    setIsScanning(true)
    try {
      const classification = await aiWasteClassification({
        imageDataUri: photo,
        userLocation: "Anna Nagar, Madurai"
      })
      setResult(classification)
      
      if (classification.retake_required) {
        toast({ 
          title: "Image Unclear", 
          description: classification.sorting_instruction, 
          variant: "destructive" 
        })
      } else {
        toast({ 
          title: "Classification Complete", 
          description: `Identified as ${classification.classification}` 
        })
      }
    } catch (error) {
      toast({ title: "Scan Failed", description: "AI could not classify the waste.", variant: "destructive" })
    } finally {
      setIsScanning(false)
    }
  }

  const handleLogWaste = () => {
    if (!result || result.retake_required) return;

    setIsLogging(true)
    setTimeout(() => {
      toast({
        title: "Waste Logged Successfully",
        description: t('recycle_points_msg'),
      })
      setIsLogging(false)
      setResult(null)
      setPhoto(null)
    }, 1200)
  }

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold font-headline text-primary">{t('mod_recycle_title')}</h1>
          <p className="text-muted-foreground">AI-powered waste sorting with reward verification.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Bell className="h-4 w-4" /> Schedule Alerts
          </Button>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-primary text-white">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-accent" />
                <CardTitle className="text-lg font-headline">CivicAI Waste Scanner</CardTitle>
              </div>
              <CardDescription className="text-primary-foreground/80">
                Log your segregation to earn Green Points and improve Madurai's recovery rate.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className={cn(
                "aspect-video bg-secondary rounded-xl flex flex-col items-center justify-center border-2 border-dashed relative overflow-hidden transition-all",
                photo ? "border-primary/20" : "border-primary/10"
              )}>
                {photo ? (
                  <>
                    <img src={photo} alt="Waste capture" className="absolute inset-0 w-full h-full object-cover" />
                    {!result && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Button variant="secondary" size="sm" onClick={() => setPhoto(null)}>Change Photo</Button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center space-y-4">
                    <Camera className="h-12 w-12 text-primary/30 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-primary">Upload Waste Photo</p>
                      <p className="text-xs text-muted-foreground">Ensure items are clearly visible and well-lit.</p>
                    </div>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      id="waste-upload" 
                      onChange={handlePhotoUpload} 
                    />
                    <Button asChild variant="outline" size="sm">
                      <label htmlFor="waste-upload" className="cursor-pointer">Select Image</label>
                    </Button>
                  </div>
                )}
              </div>

              {photo && !result && (
                 <Button 
                  className="w-full bg-accent hover:bg-accent/90 text-white font-bold h-12"
                  onClick={handleScan}
                  disabled={isScanning}
                >
                  {isScanning ? <Loader2 className="mr-2 animate-spin h-5 w-5" /> : "Verify with CivicAI"}
                </Button>
              )}

              {result && (
                <div className="space-y-6 animate-in zoom-in-95 duration-300">
                  <div className={cn(
                    "p-6 rounded-xl border flex flex-col items-center text-center gap-4",
                    result.retake_required ? "bg-red-50 border-red-200" : "bg-accent/5 border-accent/20"
                  )}>
                    <div className={cn(
                      "w-16 h-16 rounded-full flex items-center justify-center shrink-0",
                      result.retake_required ? "bg-red-100 text-red-600" : "bg-white text-accent shadow-sm"
                    )}>
                      {result.retake_required ? <AlertCircle className="h-8 w-8" /> : <Recycle className="h-8 w-8" />}
                    </div>
                    
                    <div className="space-y-2">
                      <Badge className={cn(
                        "text-xs px-4 py-0.5",
                        result.retake_required ? "bg-red-600" : "bg-primary"
                      )}>
                        {result.classification.replace('_', ' ')}
                      </Badge>
                      <h4 className="text-lg font-bold text-primary">
                        {result.retake_required ? "Action Required" : `${result.waste_type} Waste Detected`}
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                        {result.sorting_instruction}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
                       <div className="bg-white p-3 rounded-lg border text-left">
                         <p className="text-[10px] text-muted-foreground uppercase font-bold">Bin Color</p>
                         <p className="text-sm font-bold text-primary flex items-center gap-2">
                           <span className="w-3 h-3 rounded-full" style={{ backgroundColor: result.collection_bin_color.toLowerCase() }}></span>
                           {result.collection_bin_color}
                         </p>
                       </div>
                       <div className="bg-white p-3 rounded-lg border text-left">
                         <p className="text-[10px] text-muted-foreground uppercase font-bold">Confidence</p>
                         <p className="text-sm font-bold text-primary">{result.confidence_score}%</p>
                       </div>
                    </div>

                    <div className="flex gap-3 w-full pt-2">
                      <Button variant="outline" className="flex-1" onClick={() => {
                        setResult(null)
                        setPhoto(null)
                      }}>
                        <RefreshCcw className="h-4 w-4 mr-2" /> Retake
                      </Button>
                      {!result.retake_required && (
                        <Button 
                          className="flex-1 bg-primary text-white" 
                          onClick={handleLogWaste}
                          disabled={isLogging}
                        >
                          {isLogging ? <Loader2 className="animate-spin h-4 w-4" /> : "Confirm & Log"}
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {!result.retake_required && (
                    <div className="bg-green-50 p-4 rounded-xl border border-green-200 flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-green-800">Recycling Tip</p>
                        <p className="text-xs text-green-700 leading-relaxed">
                          {result.ai_decision_reason}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Collection Schedule - Anna Nagar</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { day: "Monday", type: "Dry Waste", time: "08:00 AM", status: "Active" },
                { day: "Tuesday", type: "Wet Waste", time: "07:30 AM", status: "Upcoming" },
                { day: "Wednesday", type: "Hazardous", time: "09:00 AM", status: "Weekly" },
              ].map((item) => (
                <div key={item.day} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg border border-primary/5">
                   <div className="flex gap-4 items-center">
                     <div className="w-10 h-10 rounded-lg bg-white shadow-sm flex items-center justify-center font-bold text-xs text-primary">
                       {item.day.slice(0, 3)}
                     </div>
                     <div>
                       <p className="text-sm font-bold text-primary">{item.type}</p>
                       <p className="text-[10px] text-muted-foreground">{item.time}</p>
                     </div>
                   </div>
                   <Badge variant="secondary" className="bg-white text-[10px]">{item.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Info className="h-5 w-5 text-accent" />
                Diligence Score
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-muted-foreground mb-2">
                  <span>Segregation Accuracy</span>
                  <span>74%</span>
                </div>
                <Progress value={74} className="h-2" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-green-50 rounded-xl border border-green-100 text-center">
                  <p className="text-2xl font-bold text-green-700">12</p>
                  <p className="text-[10px] text-green-600 font-bold uppercase">Wet Logs</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-center">
                  <p className="text-2xl font-bold text-blue-700">8</p>
                  <p className="text-[10px] text-blue-600 font-bold uppercase">Dry Logs</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg bg-gradient-to-br from-green-600 to-green-700 text-white relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
            <div className="absolute right-[-10%] top-[-10%] opacity-10 rotate-12 transition-transform group-hover:rotate-45 duration-700">
              <Leaf className="h-24 w-24" />
            </div>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between mb-2">
                <Badge className="bg-white/20 text-white border-none text-[10px] uppercase font-bold tracking-widest">
                  Quick Tip
                </Badge>
                <Button variant="ghost" size="icon" className="text-white/50 hover:text-white h-6 w-6">
                  <Share2 className="h-3 w-3" />
                </Button>
              </div>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                Eco Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm font-medium leading-relaxed text-green-50/90">
                “Rinsing plastic containers before recycling increases their recovery value by up to 40%.”
              </p>
              <Button 
                variant="outline" 
                className="w-full bg-white/10 text-white border-white/20 hover:bg-white hover:text-green-700 transition-all font-bold group/btn"
                onClick={() => router.push('/assistant?query=Tell me more about why rinsing plastics improves recycling value.')}
              >
                Learn More <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Camera, MapPin, Loader2, CheckCircle, AlertTriangle, Clock, ShieldAlert, ShieldCheck } from "lucide-react"
import { aiIssueClassification, type IssueClassificationOutput } from "@/ai/flows/ai-issue-classification"
import { aiImageAuthenticityValidator, type ImageAuthenticityOutput } from "@/ai/flows/ai-image-authenticity-validator"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { cn } from "@/lib/utils"
import { useLocation } from "@/hooks/use-location"
import { useLanguage } from "@/context/language-context"

export default function ComplaintsPage() {
  const { toast } = useToast()
  location = useLocation()
  const { t } = useLanguage()
  
  const [photo, setPhoto] = React.useState<string | null>(null)
  const [description, setDescription] = React.useState("")
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [validationResult, setValidationResult] = React.useState<ImageAuthenticityOutput | null>(null)
  const [result, setResult] = React.useState<IssueClassificationOutput | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhoto(reader.result as string)
        setValidationResult(null)
        setResult(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAnalyze = async () => {
    if (location.status === 'OUTSIDE_ZONE') {
      toast({ 
        title: "Restricted Action", 
        description: "Civic reporting is disabled outside Madurai limits.", 
        variant: "destructive" 
      })
      return
    }

    if (!photo) {
      toast({ title: "Photo required", description: "Please upload a photo of the issue.", variant: "destructive" })
      return
    }

    setIsProcessing(true)
    try {
      // Step 1: Forensic Validation
      const validation = await aiImageAuthenticityValidator({
        imageDataUri: photo,
        timestamp: new Date().toISOString(),
        geoLocation: { lat: location.latitude || 9.9252, lng: location.longitude || 78.1198 }
      })
      
      setValidationResult(validation)

      if (validation.status === 'REJECTED') {
        toast({ 
          title: "Authenticity Check Failed", 
          description: "This image does not appear to be a live capture.", 
          variant: "destructive" 
        })
        setIsProcessing(false)
        return
      }

      // Step 2: Issue Classification (only if accepted)
      const classification = await aiIssueClassification({
        photoDataUri: photo,
        locationDescription: description
      })
      setResult(classification)
      toast({ title: "Analysis Complete", description: "Civic issue verified and classified." })
    } catch (error) {
      toast({ title: "Processing Failed", description: "CivicAI could not process the input. Try again.", variant: "destructive" })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleConfirmSubmission = () => {
    setIsSubmitting(true)
    setTimeout(() => {
      toast({
        title: "Complaint Registered",
        description: t('complaints_points_msg'),
      })
      setPhoto(null)
      setDescription("")
      setResult(null)
      setValidationResult(null)
      setIsSubmitting(false)
    }, 1500)
  }

  return (
    <div className="p-4 lg:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold font-headline text-primary">{t('mod_complaints_title')}</h1>
        <p className="text-muted-foreground">Report issues with AI-powered forensic verification and earn rewards.</p>
      </header>

      {location.status === 'OUTSIDE_ZONE' && (
        <Alert variant="destructive" className="animate-in slide-in-from-top">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Location Access Restricted</AlertTitle>
          <AlertDescription>
            Reporting features are disabled because you are outside the Madurai municipal jurisdiction.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className={cn(
            "border-none shadow-sm bg-white transition-opacity",
            location.status === 'OUTSIDE_ZONE' && "opacity-50 pointer-events-none"
          )}>
            <CardHeader>
              <CardTitle className="text-lg font-headline">New Complaint</CardTitle>
              <CardDescription>Upload a live photo. Our AI will verify its authenticity and analyze the issue.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label>Issue Photo</Label>
                <div 
                  className={cn(
                    "border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center relative overflow-hidden transition-all",
                    photo ? "border-accent/50" : "border-muted hover:border-accent/30"
                  )}
                >
                  {photo ? (
                    <>
                      <img src={photo} alt="Issue preview" className="absolute inset-0 w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Button variant="secondary" size="sm" onClick={() => {
                          setPhoto(null)
                          setValidationResult(null)
                          setResult(null)
                        }}>Change Photo</Button>
                      </div>
                    </>
                  ) : (
                    <div className="text-center space-y-4">
                      <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto">
                        <Camera className="h-8 w-8 text-primary" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-primary">Capture or Upload</p>
                        <p className="text-xs text-muted-foreground">Geo-tagged photos are required for verification.</p>
                      </div>
                      <Input type="file" accept="image/*" className="hidden" id="photo-upload" onChange={handlePhotoUpload} />
                      <Button asChild variant="outline" size="sm" className="cursor-pointer">
                        <label htmlFor="photo-upload">Select Image</label>
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {validationResult?.status === 'REJECTED' && (
                <Alert variant="destructive" className="bg-red-50 border-red-200">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertTitle>Image Validation Rejected</AlertTitle>
                  <AlertDescription>
                    {validationResult.reason}. <strong>Please upload a genuine live photo taken from your device camera.</strong>
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-4">
                <Label htmlFor="description">Additional Context (Optional)</Label>
                <Textarea 
                  id="description" 
                  placeholder="Tell us more about the location or urgency..."
                  className="min-h-[100px] resize-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <Button 
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12" 
                onClick={handleAnalyze}
                disabled={isProcessing || !photo || validationResult?.status === 'REJECTED'}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Forensic Validation in Progress...
                  </>
                ) : (
                  "Verify & Analyze with CivicAI"
                )}
              </Button>
            </CardContent>
          </Card>

          {result && validationResult?.status === 'ACCEPTED' && (
            <div className="space-y-6 animate-in zoom-in-95 duration-300">
              <Card className="border-none shadow-md bg-accent/5">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="space-y-1">
                    <CardTitle className="text-lg font-headline text-primary flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-green-600" />
                      CivicAI Analysis Report
                    </CardTitle>
                    <CardDescription>Authenticity: Verified | Confidence: {validationResult.confidence_score}%</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-white text-accent border-accent">
                    Category Score: {(result.confidenceScore * 100).toFixed(0)}%
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white p-4 rounded-lg border">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Issue Type</p>
                      <p className="text-primary font-bold capitalize flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-accent" />
                        {result.issueType}
                      </p>
                    </div>
                    <div className="bg-white p-4 rounded-lg border">
                      <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Identified Ward</p>
                      <p className="text-primary font-bold flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-accent" />
                        {result.wardNumber || "Auto-detecting..."}
                      </p>
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-lg border">
                     <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Forensic Notes</p>
                     <p className="text-xs text-muted-foreground leading-relaxed">
                       {validationResult.reason}
                     </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg border">
                     <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">AI Summary</p>
                     <p className="text-sm leading-relaxed text-muted-foreground">
                       {result.summary}
                     </p>
                  </div>
                  <div className="flex gap-3">
                     <Button variant="outline" className="flex-1" onClick={() => {
                        setResult(null)
                        setValidationResult(null)
                     }}>Discard</Button>
                     <Button 
                      className="flex-1 bg-accent text-white" 
                      onClick={handleConfirmSubmission}
                      disabled={isSubmitting}
                     >
                       {isSubmitting ? <Loader2 className="animate-spin h-4 w-4" /> : "Confirm & Submit"}
                     </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg font-headline flex items-center gap-2">
                <Clock className="h-5 w-5 text-accent" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { title: "Garbage Pile", id: "CMD-2421", status: "In Progress" },
                { title: "Pothole Repair", id: "CMD-2419", status: "Resolved" },
                { title: "Drainage Leak", id: "CMD-2418", status: "Submitted" },
              ].map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg border border-primary/5">
                  <div>
                    <p className="text-sm font-bold text-primary">{item.title}</p>
                    <p className="text-[10px] text-muted-foreground">#{item.id}</p>
                  </div>
                  <Badge className={cn(
                    item.status === "Resolved" ? "bg-green-500" : 
                    item.status === "In Progress" ? "bg-blue-500" : "bg-yellow-500"
                  )}>{item.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-primary text-primary-foreground">
            <CardHeader>
               <CardTitle className="text-lg font-headline">Governance Trust</CardTitle>
               <CardDescription className="text-primary-foreground/70">Our system uses forensic AI to prevent fraud and ensure city resources are used where they are truly needed.</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6 text-accent" />
                 </div>
                 <div className="text-xs">
                    <p className="font-bold">Encrypted End-to-End</p>
                    <p className="opacity-70">Forensic reports are stored for audit.</p>
                 </div>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

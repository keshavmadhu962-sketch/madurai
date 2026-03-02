"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { predictCivicIssueHotspots, type AiHotspotPredictionOutput } from "@/ai/flows/ai-hotspot-prediction"
import { Loader2, BarChart3, MapPin, AlertTriangle, TrendingUp, Info, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function AnalyticsPage() {
  const [isPredicting, setIsPredicting] = React.useState(false)
  const [predictions, setPredictions] = React.useState<AiHotspotPredictionOutput | null>(null)

  const handlePredict = async () => {
    setIsPredicting(true)
    try {
      const result = await predictCivicIssueHotspots({
        historicalData: JSON.stringify([
          { location: "Meenakshi Bazaar", type: "garbage", date: "2023-10-01", status: "resolved" },
          { location: "Anna Nagar Main", type: "pothole", date: "2023-10-05", status: "submitted" },
        ]),
        realtimeReports: [
          "Garbage piling up at Sellur bridge",
          "Drainage leakage reported near Simmakkal"
        ],
        additionalContext: "Heavy rainfall expected in next 48 hours."
      })
      setPredictions(result)
    } catch (error) {
      console.error(error)
    } finally {
      setIsPredicting(false)
    }
  }

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold font-headline text-primary">City Cleanliness Index</h1>
        <p className="text-muted-foreground">Real-time data aggregation and AI-powered intervention planning.</p>
      </header>

      <div className="grid lg:grid-cols-4 gap-6">
        {[
          { label: "Overall Index", value: "84/100", icon: BarChart3, trend: "+4%" },
          { label: "Public Toilet Rating", value: "3.8/5", icon: Info, trend: "-0.2" },
          { label: "Resolution Rate", value: "92%", icon: BarChart3, trend: "+12%" },
          { label: "Waste Recovery", value: "68%", icon: BarChart3, trend: "+5%" },
        ].map(stat => (
          <Card key={stat.label} className="border-none shadow-sm bg-white">
            <CardContent className="p-4 flex flex-col items-center text-center gap-1">
              <div className="p-2 bg-secondary rounded-lg mb-2">
                <stat.icon className="h-5 w-5 text-primary" />
              </div>
              <p className="text-2xl font-bold text-primary">{stat.value}</p>
              <p className="text-[10px] text-muted-foreground uppercase font-bold">{stat.label}</p>
              <span className="text-[10px] text-green-600 font-bold">{stat.trend}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm bg-white overflow-hidden">
            <CardHeader className="bg-primary text-white">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg font-headline">AI Hotspot Prediction</CardTitle>
                  <CardDescription className="text-primary-foreground/70">Predicting issues before they happen using machine learning.</CardDescription>
                </div>
                <Button 
                  className="bg-accent hover:bg-accent/90 text-white font-bold"
                  onClick={handlePredict}
                  disabled={isPredicting}
                >
                  {isPredicting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Search className="h-4 w-4 mr-2" />}
                  Run Predictive AI
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {predictions ? (
                <div className="space-y-6 animate-in fade-in duration-500">
                  {predictions.predictedHotspots.map((hotspot, idx) => (
                    <div key={idx} className="p-4 bg-secondary/30 rounded-xl border border-primary/5 flex gap-4">
                       <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center shrink-0">
                         <AlertTriangle className="h-6 w-6 text-red-500" />
                       </div>
                       <div className="space-y-2 flex-1">
                         <div className="flex justify-between items-start">
                           <h4 className="text-sm font-bold text-primary">{hotspot.location}</h4>
                           <Badge className="bg-white text-primary border-primary">{(hotspot.confidence * 100).toFixed(0)}% Conf</Badge>
                         </div>
                         <p className="text-xs font-medium text-accent uppercase tracking-wider">{hotspot.issueType}</p>
                         <p className="text-xs text-muted-foreground leading-relaxed">{hotspot.reasoning}</p>
                         <Button variant="link" size="sm" className="p-0 text-primary h-auto font-bold">Deploy Prevention Team <TrendingUp className="ml-1 h-3 w-3" /></Button>
                       </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 space-y-4">
                   <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto opacity-50">
                     <BarChart3 className="h-8 w-8 text-primary" />
                   </div>
                   <p className="text-sm text-muted-foreground">Click "Run Predictive AI" to analyze historical patterns and real-time reports.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Ward Comparison</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
               {[
                 { name: "Anna Nagar", score: 92 },
                 { name: "K.K. Nagar", score: 85 },
                 { name: "Melur", score: 72 },
                 { name: "Sellur", score: 64 },
               ].map(ward => (
                 <div key={ward.name} className="space-y-2">
                   <div className="flex justify-between text-xs font-bold text-primary">
                     <span>{ward.name}</span>
                     <span>{ward.score}%</span>
                   </div>
                   <Progress value={ward.score} className="h-1.5" />
                 </div>
               ))}
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-white">
            <CardHeader>
              <CardTitle className="text-lg font-headline">Impact Map</CardTitle>
              <CardDescription>Live heatmap of reported issues</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="aspect-square bg-secondary rounded-xl relative overflow-hidden flex items-center justify-center">
                 <MapPin className="h-8 w-8 text-accent animate-bounce" />
                 <p className="absolute bottom-4 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Interactive Map Loading...</p>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

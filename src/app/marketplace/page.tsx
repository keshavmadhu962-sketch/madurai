
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { aiWasteMatching, type AiWasteMatchingOutput } from "@/ai/flows/ai-waste-matching"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Store, MapPin, Leaf, CheckCircle2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog"
import { useFirestore, useUser, addDocumentNonBlocking } from "@/firebase"
import { collection, serverTimestamp } from "firebase/firestore"
import { useLocation } from "@/hooks/use-location"

export default function MarketplacePage() {
  const { toast } = useToast()
  const { user } = useUser()
  const firestore = useFirestore()
  const location = useLocation()

  // Marketplace State
  const [wasteType, setWasteType] = React.useState("")
  const [quantity, setQuantity] = React.useState("")
  const [isMatching, setIsMatching] = React.useState(false)
  const [matchResult, setMatchResult] = React.useState<AiWasteMatchingOutput | null>(null)

  // Farmer Form State
  const [isFarmerModalOpen, setIsFarmerModalOpen] = React.useState(false)
  const [isSubmittingFarmer, setIsSubmittingFarmer] = React.useState(false)
  const [farmerData, setFarmerData] = React.useState({
    fullName: "",
    farmName: "",
    email: "",
    phone: "",
    location: "",
    inputsNeeded: ""
  })

  // Auto-fill location when modal opens
  React.useEffect(() => {
    if (isFarmerModalOpen && location.areaName && !farmerData.location) {
      setFarmerData(prev => ({ ...prev, location: `${location.areaName}, Madurai` }))
    }
  }, [isFarmerModalOpen, location.areaName])

  const handleMatch = async () => {
    if (!wasteType || !quantity) {
      toast({ title: "Details required", description: "Please provide waste type and quantity.", variant: "destructive" })
      return
    }

    setIsMatching(true)
    try {
      const result = await aiWasteMatching({
        wasteType,
        quantity,
        residentLocation: location.areaName || "Madurai",
        description: "Freshly separated organic waste"
      })
      setMatchResult(result)
    } catch (error) {
      toast({ title: "Matching Error", description: "Could not find matches at this time.", variant: "destructive" })
    } finally {
      setIsMatching(false)
    }
  }

  const handleFarmerSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!firestore || !user) return

    if (!farmerData.fullName || !farmerData.email) {
      toast({ title: "Required Fields", description: "Please fill in your name and email.", variant: "destructive" })
      return
    }

    setIsSubmittingFarmer(true)
    
    const farmersRef = collection(firestore, "farmersHub")
    
    addDocumentNonBlocking(farmersRef, {
      ...farmerData,
      registeredAt: serverTimestamp(),
      userId: user.uid
    })

    // Restored: Simulated local success delay for better UX visibility
    setTimeout(() => {
      setIsSubmittingFarmer(false)
      setIsFarmerModalOpen(false)
      setFarmerData({
        fullName: "",
        farmName: "",
        email: "",
        phone: "",
        location: "",
        inputsNeeded: ""
      })
      toast({
        title: "Registration Received",
        description: "Thank you for registering! Your request has been received and accepted.",
      })
    }, 1000)
  }

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold font-headline text-primary">Poo-Chakram Marketplace</h1>
        <p className="text-muted-foreground">The Circular Economy: Connecting residents with organic waste to local farmers.</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-sm bg-white sticky top-24">
            <CardHeader className="bg-primary text-white rounded-t-lg">
              <CardTitle className="text-lg font-headline">List Your Waste</CardTitle>
              <CardDescription className="text-primary-foreground/70">Find a farmer who needs your organic scraps.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>What do you have?</Label>
                  <Select onValueChange={setWasteType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select waste type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kitchen scraps">Kitchen Scraps</SelectItem>
                      <SelectItem value="temple flowers">Temple Flowers</SelectItem>
                      <SelectItem value="coconut shells">Coconut Shells</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Approx. Quantity (kg)</Label>
                  <Input 
                    type="number" 
                    placeholder="e.g. 5" 
                    value={quantity} 
                    onChange={(e) => setQuantity(e.target.value)} 
                  />
                </div>
              </div>

              <Button 
                className="w-full bg-accent hover:bg-accent/90 text-white font-bold h-12"
                onClick={handleMatch}
                disabled={isMatching || !wasteType}
              >
                {isMatching ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : "AI Match Farmers"}
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {matchResult ? (
            <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold font-headline text-primary">Intelligent Matches</h3>
                <Button variant="ghost" size="sm" onClick={() => setMatchResult(null)}>Reset</Button>
              </div>

              <div className="grid gap-4">
                {matchResult.matches.map((match) => (
                  <Card key={match.farmerId} className="border border-accent/20 bg-accent/5 hover:border-accent transition-colors">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row gap-6">
                        <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center flex-shrink-0 text-accent border border-accent/10">
                          <Store className="h-8 w-8" />
                        </div>
                        <div className="flex-1 space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-lg font-bold text-primary">{match.farmerName}</h4>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {match.farmLocation}
                              </p>
                            </div>
                            <Badge variant="outline" className="bg-white text-accent border-accent">Top Match</Badge>
                          </div>
                          <p className="text-sm leading-relaxed text-muted-foreground bg-white/50 p-3 rounded-lg border border-accent/5">
                            <span className="font-bold text-primary italic">AI Reason:</span> {match.matchReason}
                          </p>
                          <div className="flex gap-2">
                            <Button size="sm" className="bg-primary text-white font-bold px-6">Direct Offer</Button>
                            <Button size="sm" variant="outline" className="border-accent text-accent">Contact</Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="relative rounded-2xl overflow-hidden bg-primary p-8 text-white min-h-[300px] flex flex-col justify-center">
                 <div className="absolute top-0 right-0 w-1/3 h-full opacity-20">
                    <Store className="w-full h-full rotate-12" />
                 </div>
                 <h2 className="text-3xl font-bold font-headline mb-4 relative z-10">Waste is just raw material in the wrong place.</h2>
                 <p className="text-primary-foreground/80 max-w-md relative z-10 mb-6">
                    Join 1,200+ residents currently fueling Madurai's local farms with high-quality organic waste.
                 </p>
                 <div className="flex gap-4 relative z-10">
                    <div className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/20">
                       <p className="text-2xl font-bold text-accent">2.4 Tons</p>
                       <p className="text-[10px] text-white/60 uppercase font-bold">Transferred</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-lg p-3 border border-white/20">
                       <p className="text-2xl font-bold text-accent">142</p>
                       <p className="text-[10px] text-white/60 uppercase font-bold">Active Farmers</p>
                    </div>
                 </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-none shadow-sm bg-white p-6">
                   <h3 className="text-lg font-bold font-headline text-primary mb-2">How it works</h3>
                   <ol className="space-y-4 pt-4">
                     <li className="flex gap-3 text-sm">
                       <span className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center font-bold flex-shrink-0">1</span>
                       <p className="text-muted-foreground">List your fresh organic scraps (temple flowers, fruit peels, etc.)</p>
                     </li>
                     <li className="flex gap-3 text-sm">
                       <span className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center font-bold flex-shrink-0">2</span>
                       <p className="text-muted-foreground">AI identifies local farmers who need your specific waste type.</p>
                     </li>
                     <li className="flex gap-3 text-sm">
                       <span className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center font-bold flex-shrink-0">3</span>
                       <p className="text-muted-foreground">Coordinate pickup and earn +100 Green Points for every exchange.</p>
                     </li>
                   </ol>
                </Card>

                <Card className="border-none shadow-sm bg-accent text-white p-6 relative overflow-hidden">
                   <Leaf className="absolute right-[-10%] top-[-10%] h-32 w-32 opacity-10" />
                   <h3 className="text-lg font-bold font-headline mb-2">Farmer's Hub</h3>
                   <p className="text-sm opacity-90 mb-4 leading-relaxed">Are you a local organic farmer looking for compostable inputs? Join our network.</p>
                   
                   <Dialog open={isFarmerModalOpen} onOpenChange={setIsFarmerModalOpen}>
                     <DialogTrigger asChild>
                       <Button variant="secondary" className="w-full font-bold">Register as Farmer</Button>
                     </DialogTrigger>
                     <DialogContent className="max-w-md sm:max-w-lg">
                       <form onSubmit={handleFarmerSubmit}>
                         <DialogHeader>
                           <DialogTitle className="text-xl font-bold font-headline text-primary">Farmer Registration</DialogTitle>
                           <DialogDescription>
                             Join the Poo-Chakram circular network. Fill out the details below to start receiving organic waste inputs.
                           </DialogDescription>
                         </DialogHeader>
                         <div className="grid gap-4 py-6">
                           <div className="grid sm:grid-cols-2 gap-4">
                             <div className="space-y-2">
                               <Label htmlFor="fullName">Full Name *</Label>
                               <Input 
                                id="fullName" 
                                value={farmerData.fullName} 
                                onChange={e => setFarmerData({...farmerData, fullName: e.target.value})}
                                placeholder="Your Name"
                                required
                               />
                             </div>
                             <div className="space-y-2">
                               <Label htmlFor="farmName">Farm Name (Optional)</Label>
                               <Input 
                                id="farmName" 
                                value={farmerData.farmName} 
                                onChange={e => setFarmerData({...farmerData, farmName: e.target.value})}
                                placeholder="Green Acres"
                               />
                             </div>
                           </div>
                           <div className="grid sm:grid-cols-2 gap-4">
                             <div className="space-y-2">
                               <Label htmlFor="email">Email *</Label>
                               <Input 
                                id="email" 
                                type="email"
                                value={farmerData.email} 
                                onChange={e => setFarmerData({...farmerData, email: e.target.value})}
                                placeholder="farmer@example.com"
                                required
                               />
                             </div>
                             <div className="space-y-2">
                               <Label htmlFor="phone">Phone Number</Label>
                               <Input 
                                id="phone" 
                                type="tel"
                                value={farmerData.phone} 
                                onChange={e => setFarmerData({...farmerData, phone: e.target.value})}
                                placeholder="+91 ..."
                               />
                             </div>
                           </div>
                           <div className="space-y-2">
                             <Label htmlFor="location">Location</Label>
                             <div className="relative">
                               <Input 
                                id="location" 
                                value={farmerData.location} 
                                onChange={e => setFarmerData({...farmerData, location: e.target.value})}
                                placeholder="Street, Ward, Area"
                                className="pr-10"
                               />
                               <MapPin className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                             </div>
                           </div>
                           <div className="space-y-2">
                             <Label htmlFor="inputs">Inputs Needed (Optional)</Label>
                             <Textarea 
                               id="inputs" 
                               value={farmerData.inputsNeeded} 
                               onChange={e => setFarmerData({...farmerData, inputsNeeded: e.target.value})}
                               placeholder="e.g. 10kg vegetable peels weekly, fresh flowers, etc."
                               className="min-h-[80px]"
                             />
                           </div>
                         </div>
                         <DialogFooter>
                           <Button 
                            type="submit" 
                            className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12"
                            disabled={isSubmittingFarmer}
                           >
                             {isSubmittingFarmer ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : "Register as Farmer"}
                           </Button>
                         </DialogFooter>
                       </form>
                     </DialogContent>
                   </Dialog>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

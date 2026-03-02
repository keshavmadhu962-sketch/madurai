'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { 
  useUser, 
  useFirestore, 
  useCollection, 
  useMemoFirebase,
  updateDocumentNonBlocking,
  setDocumentNonBlocking
} from '@/firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  doc, 
  increment, 
  serverTimestamp
} from 'firebase/firestore';
import { Loader2, MapPin, Calendar, CheckCircle2, ShieldAlert, Users, Sparkles, Award } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useLanguage } from '@/context/language-context';

interface CleanDrive {
  id: string;
  title: string;
  location: string;
  startTime: string;
  endTime: string;
  maxVolunteers: number;
  registeredCount: number;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

export function VolunteerSection() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { t } = useLanguage();

  const driveQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'cleanDrives'),
      where('status', '==', 'UPCOMING'),
      orderBy('startTime', 'asc'),
      limit(1)
    );
  }, [firestore, user]);

  const { data: drives, isLoading: isDrivesLoading, error: drivesError } = useCollection<CleanDrive>(driveQuery);
  const drive = drives?.[0] || null;

  const regQuery = useMemoFirebase(() => {
    if (!firestore || !drive || !user) return null;
    return query(
      collection(firestore, 'cleanDrives', drive.id, 'registrations'), 
      where('userId', '==', user.uid)
    );
  }, [firestore, drive, user]);

  const { data: registration, isLoading: isRegLoading } = useCollection(regQuery);
  const isRegistered = registration && registration.length > 0;

  const handleRegister = () => {
    if (!drive || !user || isRegistered || !firestore) return;

    const driveRef = doc(firestore, 'cleanDrives', drive.id);
    const registrationRef = doc(firestore, 'cleanDrives', drive.id, 'registrations', user.uid);

    setDocumentNonBlocking(registrationRef, {
      id: user.uid,
      driveId: drive.id,
      userId: user.uid,
      registeredAt: serverTimestamp(),
    }, { merge: true });

    updateDocumentNonBlocking(driveRef, {
      registeredCount: increment(1)
    });
  };

  if (isUserLoading || isDrivesLoading) {
    return (
      <Card className="border-none shadow-sm bg-primary/5 h-64 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
      </Card>
    );
  }

  if (drivesError) {
    return (
      <Card className="border-none shadow-sm bg-white">
        <CardHeader>
          <Alert variant="destructive">
            <ShieldAlert className="h-4 w-4" />
            <AlertTitle>Database Access Error</AlertTitle>
            <AlertDescription>
              Connection failed. Please refresh.
            </AlertDescription>
          </Alert>
        </CardHeader>
      </Card>
    );
  }

  if (!drive) {
    return (
      <Card className="border-none shadow-sm bg-primary text-primary-foreground">
        <CardHeader>
          <CardTitle className="text-xl font-bold font-headline text-white">Join a Clean Drive</CardTitle>
          <CardDescription className="text-primary-foreground/70">No active drives scheduled. Check back later!</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const startDate = new Date(drive.startTime);
  const formattedDate = isNaN(startDate.getTime()) ? 'Date TBD' : startDate.toLocaleString('en-IN', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  });

  const progressValue = (drive.registeredCount / drive.maxVolunteers) * 100;
  const isFull = drive.registeredCount >= drive.maxVolunteers;

  return (
    <Card className="border-none shadow-sm bg-primary text-primary-foreground relative overflow-hidden group">
      <div className="absolute right-[-20%] top-[-20%] w-64 h-64 bg-accent/20 rounded-full blur-3xl transition-transform group-hover:scale-110" />
      <CardHeader className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-xl font-bold font-headline text-white">Join a Clean Drive</CardTitle>
          <Badge className="bg-accent text-white border-none text-[10px] uppercase font-black">+150 Points</Badge>
        </div>
        <CardDescription className="text-primary-foreground/70">Participate in community cleaning activities and earn big rewards.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 relative z-10">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-5 space-y-4 border border-white/10">
          <div className="space-y-2">
            <h4 className="text-md font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              {drive.title}
            </h4>
            <div className="grid gap-1.5">
               <p className="text-xs text-primary-foreground/80 flex items-center gap-2">
                 <MapPin className="h-3 w-3 text-accent" /> {drive.location}
               </p>
               <p className="text-xs text-primary-foreground/80 flex items-center gap-2">
                 <Calendar className="h-3 w-3 text-accent" /> {formattedDate}
               </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-primary-foreground/60">
              <span>Community Progress</span>
              <span>{drive.registeredCount} / {drive.maxVolunteers}</span>
            </div>
            <Progress value={progressValue} className="h-2 bg-white/10" />
            
            <div className="flex items-center gap-2 pt-2">
               <div className="flex -space-x-2">
                 {[1,2,3,4,5].map(i => (
                    <Avatar key={i} className="h-6 w-6 border-2 border-primary ring-0">
                       <AvatarImage src={`https://picsum.photos/seed/vol-${i}/100/100`} />
                       <AvatarFallback className="text-[8px]">V</AvatarFallback>
                    </Avatar>
                 ))}
               </div>
               {drive.registeredCount > 5 && (
                 <span className="text-[10px] font-bold text-accent">+{drive.registeredCount - 5} Joiners</span>
               )}
            </div>
          </div>
        </div>

        <Button 
          className={cn(
            "w-full font-bold h-12 shadow-xl transition-all active:scale-95 border-none",
            isRegistered ? "bg-green-500 hover:bg-green-600" : "bg-accent hover:bg-accent/90"
          )}
          onClick={handleRegister}
          disabled={isRegLoading || !!isRegistered || isFull}
        >
          {isRegLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isRegistered ? (
            '✅ Registered for Points'
          ) : isFull ? (
            'Drive Full'
          ) : (
            'Register & Earn'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

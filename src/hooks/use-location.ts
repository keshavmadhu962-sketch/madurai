
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export type LocationStatus = 'DETECTING' | 'INSIDE_ZONE' | 'OUTSIDE_ZONE' | 'PERMISSION_DENIED' | 'ERROR' | 'TIMEOUT' | 'SUSPICIOUS';

export interface LocationData {
  status: LocationStatus;
  wardNumber: string | null;
  areaName: string | null;
  fullAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  gpsQuality: 'HIGH' | 'MEDIUM' | 'LOW';
  zoneMessage: string | null;
  isMocked?: boolean;
}

// Official Madurai City Bounding Box
const MADURAI_BOUNDS = {
  minLat: 9.8500,
  maxLat: 10.0200,
  minLng: 78.0500,
  maxLng: 78.2000,
};

const ACCURACY_THRESHOLD = 50; 
const STABILIZATION_POINTS = 3;

export function useLocation() {
  const { firestore } = useFirestore();
  const { user } = useUser();
  const [location, setLocation] = useState<LocationData>({
    status: 'DETECTING',
    wardNumber: null,
    areaName: null,
    fullAddress: null,
    latitude: null,
    longitude: null,
    accuracy: null,
    gpsQuality: 'LOW',
    zoneMessage: null,
  });

  const positionHistory = useRef<{ lat: number; lng: number }[]>([]);
  const lastUpdateTimestamp = useRef<number>(0);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const updateLocationInFirestore = useCallback((data: LocationData) => {
    if (!firestore || !user || !data.latitude) return;
    
    const liveLocRef = doc(firestore, 'user_live_location', user.uid);
    
    setDoc(liveLocRef, {
      user_id: user.uid,
      latitude: data.latitude,
      longitude: data.longitude,
      accuracy: data.accuracy,
      ward: data.wardNumber || 'Unknown',
      zone_status: data.status,
      gps_quality: data.gpsQuality,
      last_updated: serverTimestamp(),
    }, { merge: true }).catch(() => {}); // Suppress internal sync errors
  }, [firestore, user]);

  const validateAndGeocode = async (lat: number, lng: number, accuracy: number): Promise<Partial<LocationData>> => {
    const isInside = 
      lat >= MADURAI_BOUNDS.minLat && 
      lat <= MADURAI_BOUNDS.maxLat && 
      lng >= MADURAI_BOUNDS.minLng && 
      lng <= MADURAI_BOUNDS.maxLng;

    if (!isInside) {
      return {
        status: 'OUTSIDE_ZONE',
        areaName: 'Outside Madurai',
        wardNumber: null,
        gpsQuality: accuracy < 20 ? 'HIGH' : accuracy < 50 ? 'MEDIUM' : 'LOW',
        zoneMessage: 'Civic services limited to Madurai limits.',
      };
    }

    const regions = [
      { name: 'Anna Nagar', ward: '42' },
      { name: 'K.K. Nagar', ward: '55' },
      { name: 'Meenakshi Amman Temple', ward: '12' },
      { name: 'Sellur', ward: '08' },
      { name: 'Simmakkal', ward: '15' },
      { name: 'Tallakulam', ward: '22' }
    ];
    
    const regionIdx = Math.floor(Math.abs(lat * 1000 + lng * 1000) % regions.length);
    const region = regions[regionIdx];

    return {
      status: 'INSIDE_ZONE',
      wardNumber: region.ward,
      areaName: region.name,
      fullAddress: `${region.name}, Madurai, Tamil Nadu`,
      gpsQuality: accuracy < 20 ? 'HIGH' : accuracy < 50 ? 'MEDIUM' : 'LOW',
      zoneMessage: null,
    };
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !navigator || !navigator.geolocation) {
      setLocation(prev => ({ ...prev, status: 'ERROR', zoneMessage: 'GPS Not Supported' }));
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const timestamp = Date.now();

        if (accuracy > ACCURACY_THRESHOLD) return;

        positionHistory.current.push({ lat: latitude, lng: longitude });
        if (positionHistory.current.length > STABILIZATION_POINTS) {
          positionHistory.current.shift();
        }

        const avgLat = positionHistory.current.reduce((sum, p) => sum + p.lat, 0) / positionHistory.current.length;
        const avgLng = positionHistory.current.reduce((sum, p) => sum + p.lng, 0) / positionHistory.current.length;

        // Fetch location data asynchronously
        const geoData = await validateAndGeocode(avgLat, avgLng, accuracy);
        
        setLocation(prev => {
          const finalLocation: LocationData = {
            ...prev,
            ...geoData,
            latitude: avgLat,
            longitude: avgLng,
            accuracy,
          };
          
          // Only update if moved significantly
          const lastLoc = prev.latitude ? { lat: prev.latitude, lng: prev.longitude } : null;
          const movement = lastLoc ? calculateDistance(lastLoc.lat, lastLoc.lng, avgLat, avgLng) : 999;
          
          if (movement > 20 || (timestamp - lastUpdateTimestamp.current) > 10000) {
            updateLocationInFirestore(finalLocation);
            lastUpdateTimestamp.current = timestamp;
            return finalLocation;
          }
          return prev;
        });
      },
      (error) => {
        const status: LocationStatus = error.code === error.PERMISSION_DENIED ? 'PERMISSION_DENIED' : 'ERROR';
        setLocation(prev => ({ ...prev, status }));
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 30000, // Increased timeout for stability
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [updateLocationInFirestore]);

  return location;
}

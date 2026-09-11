import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Bus, 
  Clock, 
  Navigation, 
  MapPin, 
  ArrowRight, 
  AlertCircle,
  RefreshCcw
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface BusRoute {
  id: number;
  routeNumber: string;
  name: string;
  nearestStop: {
    id: number;
    name: string;
    distance: string;
  };
  buses: Array<{
    id: number;
    eta: string;
    occupancy: number;
  }>;
}

interface NearestRoutesProps {
  onRouteSelect: (routeId: number) => void;
  onStopSelect: (stopId: number) => void;
  userLocation?: { lat: number; lng: number } | null;
}

export function NearestRoutes({ 
  onRouteSelect, 
  onStopSelect, 
  userLocation 
}: NearestRoutesProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [routes, setRoutes] = useState<BusRoute[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // This would be replaced with a real API call in production
  useEffect(() => {
    // Simulate loading
    setLoading(true);
    setError(null);

    // Simulate API fetch delay
    const timer = setTimeout(() => {
      if (!userLocation) {
        setError(t('routes.locationNeeded'));
        setLoading(false);
        return;
      }

      // Mock data - in production this would come from API based on user location
      const mockNearestRoutes: BusRoute[] = [
        {
          id: 1,
          routeNumber: '7A',
          name: 'Uttara - Motijheel',
          nearestStop: {
            id: 1,
            name: 'Gulshan 1',
            distance: '0.5 km',
          },
          buses: [
            { id: 101, eta: '3 min', occupancy: 55 },
            { id: 102, eta: '15 min', occupancy: 30 },
            { id: 103, eta: '28 min', occupancy: 20 },
          ],
        },
        {
          id: 2,
          routeNumber: '9C',
          name: 'Gulshan - Dhanmondi',
          nearestStop: {
            id: 2,
            name: 'Banani',
            distance: '1.2 km',
          },
          buses: [
            { id: 104, eta: '5 min', occupancy: 75 },
            { id: 105, eta: '22 min', occupancy: 40 },
          ],
        },
        {
          id: 3,
          routeNumber: '15',
          name: 'Airport - Kamalapur',
          nearestStop: {
            id: 3,
            name: 'Mohakhali',
            distance: '2.0 km',
          },
          buses: [
            { id: 106, eta: '8 min', occupancy: 90 },
            { id: 107, eta: '35 min', occupancy: 35 },
          ],
        },
      ];

      setRoutes(mockNearestRoutes);
      setLastUpdated(new Date());
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [userLocation, t]);

  // Function to refresh data
  const refreshData = () => {
    setLoading(true);
    
    // Simulate refresh delay
    setTimeout(() => {
      setLastUpdated(new Date());
      setLoading(false);
    }, 1000);
  };

  // Get occupancy color based on percentage
  const getOccupancyColor = (occupancy: number) => {
    if (occupancy < 40) return 'bg-green-500';
    if (occupancy < 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // Get occupancy text description
  const getOccupancyText = (occupancy: number) => {
    if (occupancy < 40) return t('routes.lowOccupancy');
    if (occupancy < 70) return t('routes.mediumOccupancy');
    return t('routes.highOccupancy');
  };

  return (
    <Card className="shadow-lg ring-1 ring-border/10 transition-all duration-300 hover:shadow-xl bg-background/70 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg font-medium flex gap-2 items-center">
              <Bus className="h-5 w-5 text-primary" />
              {t('routes.nearestBuses')}
            </CardTitle>
            <CardDescription className="mt-1">{t('routes.nearestBusesDescription')}</CardDescription>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0"
            onClick={refreshData}
            disabled={loading}
          >
            <RefreshCcw className={cn("h-4 w-4", loading && "animate-spin")} />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        {error ? (
          <div className="bg-muted/50 rounded-lg p-4 text-center">
            <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-3 gap-2"
              onClick={() => {
                // This would trigger location permission request
                setError(null);
                setLoading(true);
                
                // Simulate location detection
                setTimeout(() => {
                  setLoading(false);
                }, 1000);
              }}
            >
              <Navigation className="h-4 w-4" />
              {t('routes.enableLocation')}
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 border border-border/10 rounded-lg">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div>
                      <Skeleton className="h-4 w-32 mb-2" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-12 rounded-full" />
                </div>
                <div className="mb-3 border-t border-border/10 pt-3">
                  <div className="flex gap-2 items-center">
                    <Skeleton className="h-4 w-4 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="space-y-2">
                  {[1, 2].map((j) => (
                    <div key={j} className="flex justify-between items-center">
                      <div className="flex gap-2">
                        <Skeleton className="h-4 w-4" />
                        <Skeleton className="h-4 w-16" />
                      </div>
                      <Skeleton className="h-3 w-24" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground text-right">
              {t('routes.lastUpdated')}: {lastUpdated.toLocaleTimeString()}
            </p>
            
            {routes.map((route) => (
              <div 
                key={route.id} 
                className="p-3 border border-border/10 rounded-lg bg-background/50 hover:bg-background/60 transition-all shadow-sm hover:shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bus className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium">
                        <Badge variant="outline" className="mr-2 bg-primary/5">
                          {route.routeNumber}
                        </Badge>
                        {route.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {route.buses.length} {t('routes.busesOnRoute')}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="p-0 h-8 w-8"
                    onClick={() => onRouteSelect(route.id)}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
                
                <div 
                  className="mb-3 border-t border-border/10 pt-3 flex items-center gap-2 cursor-pointer"
                  onClick={() => onStopSelect(route.nearestStop.id)}
                >
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {route.nearestStop.name}
                    <span className="text-xs text-muted-foreground ml-1">
                      ({route.nearestStop.distance})
                    </span>
                  </span>
                </div>
                
                <div className="space-y-2">
                  {route.buses.slice(0, 3).map((bus) => (
                    <div key={bus.id} className="flex justify-between items-center">
                      <div className="flex gap-2 items-center">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{bus.eta}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-xs text-muted-foreground">
                          {getOccupancyText(bus.occupancy)}
                        </div>
                        <div className="h-2 w-16 bg-muted rounded-full">
                          <div 
                            className={cn("h-full rounded-full", getOccupancyColor(bus.occupancy))} 
                            style={{ width: `${bus.occupancy}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
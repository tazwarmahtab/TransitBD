import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LiveMap } from '@/components/ui/live-map';
import { MapPin, Clock, Bus, Train, Calendar, ArrowDown, ArrowRight, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

// Define interface for the route details
interface RouteDetailProps {
  route: {
    id: number;
    name: string;
    startLocation: { lat: number; lng: number; name: string };
    endLocation: { lat: number; lng: number; name: string };
    transportType: string;
    fare: string;
    distance: string;
    duration: string;
    departureTimes: string[];
    occupancy: number; // in percentage
  };
  vehicles: Array<{
    id: number;
    type: string;
    location: { lat: number; lng: number };
    eta?: string;
    occupancy?: number;
  }>;
  onClose: () => void;
}

export function RouteDetail({ route, vehicles, onClose }: RouteDetailProps) {
  const { t } = useTranslation();
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  
  // Calculate the route waypoints (simplified for this example)
  const routeCenter = {
    lat: (route.startLocation.lat + route.endLocation.lat) / 2,
    lng: (route.startLocation.lng + route.endLocation.lng) / 2
  };
  
  // Get occupancy color based on percentage
  const getOccupancyColor = (occupancy: number) => {
    if (occupancy < 40) return 'bg-green-500';
    if (occupancy < 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl">{route.name}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              {route.transportType === 'BUS' ? (
                <Bus className="h-4 w-4 text-primary" />
              ) : (
                <Train className="h-4 w-4 text-primary" />
              )}
              <span>{route.transportType}</span>
              <span>•</span>
              <span>{route.distance}</span>
              <span>•</span>
              <span>{route.duration}</span>
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-lg font-medium">{route.fare}</Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="h-64 rounded-md overflow-hidden">
          <LiveMap 
            showUserLocation={true}
            vehicles={vehicles}
            showTraffic={true}
            className="w-full h-full"
          />
        </div>
        
        <div className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex flex-col items-center">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div className="h-14 border-l border-dashed border-primary/30"></div>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
            </div>
            
            <div className="flex-1">
              <div className="mb-4">
                <h3 className="font-medium">{route.startLocation.name}</h3>
              </div>
              
              <div>
                <h3 className="font-medium">{route.endLocation.name}</h3>
              </div>
            </div>
          </div>
          
          <div className="mb-4">
            <h3 className="font-medium flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4" />
              {t('routes.departures')}
            </h3>
            
            <div className="flex flex-wrap gap-2">
              {route.departureTimes.map((time, index) => (
                <Button
                  key={index}
                  variant={selectedTime === time ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTime(time)}
                  className="rounded-full"
                >
                  {time}
                </Button>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-medium flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4" />
              {t('routes.vehicles')}
            </h3>
            
            <div className="space-y-2">
              {vehicles.map((vehicle) => (
                <div 
                  key={vehicle.id} 
                  className="flex items-center justify-between p-3 rounded-lg bg-background/60 border border-border/20"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      {vehicle.type === 'BUS' ? (
                        <Bus className="h-5 w-5 text-primary" />
                      ) : (
                        <Train className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium">{t('routes.vehicle')} #{vehicle.id}</h4>
                      {vehicle.eta && (
                        <p className="text-sm text-muted-foreground">
                          ETA: {vehicle.eta}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {vehicle.occupancy !== undefined && (
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <div className="h-2 w-16 bg-muted rounded-full">
                        <div 
                          className={cn("h-full rounded-full", getOccupancyColor(vehicle.occupancy))} 
                          style={{ width: `${vehicle.occupancy}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between pt-2 pb-4">
        <Button variant="outline" onClick={onClose}>
          {t('routes.back')}
        </Button>
        
        <Button className="gap-2">
          {t('routes.bookTicket')}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
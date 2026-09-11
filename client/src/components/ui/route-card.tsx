import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Bus, 
  Train, 
  Clock, 
  Users, 
  MapPin, 
  ArrowRight,
  ArrowDownRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ExtendedRoute } from '@/hooks/use-routes';

interface RouteCardProps {
  route: ExtendedRoute;
  onClick: (routeId: number) => void;
}

export function RouteCard({ route, onClick }: RouteCardProps) {
  // Get the icon component based on transport type
  const TransportIcon = route.transportType === 'BUS' ? Bus : Train;
  
  // Get occupancy color based on percentage
  const getOccupancyColor = (occupancy: number) => {
    if (occupancy < 40) return 'bg-green-500';
    if (occupancy < 70) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card 
      className="hover:shadow-md transition-all border border-border/10 cursor-pointer"
      onClick={() => onClick(route.id)}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <div className="flex gap-3 items-center">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <TransportIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium">{route.name}</h3>
              <p className="text-sm text-muted-foreground">
                {route.distance} • {route.duration}
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-base font-medium">{route.fare}</Badge>
        </div>
        
        <div className="mb-3">
          <div className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="h-3 w-3 text-primary" />
              </div>
              <div className="h-10 border-l border-dashed border-primary/30"></div>
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                <MapPin className="h-3 w-3 text-primary" />
              </div>
            </div>
            
            <div className="flex-1">
              <p className="text-sm mb-2">{route.startLocation.name}</p>
              <p className="text-sm">{route.endLocation.name}</p>
            </div>
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{route.departureTimes[0]}</span>
            <span className="text-xs text-muted-foreground">+{route.departureTimes.length - 1} more</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div className="h-2 w-16 bg-muted rounded-full">
              <div 
                className={cn("h-full rounded-full", getOccupancyColor(route.occupancy))} 
                style={{ width: `${route.occupancy}%` }}
              />
            </div>
          </div>
          
          <Button variant="ghost" size="sm" className="p-0 h-8 w-8">
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
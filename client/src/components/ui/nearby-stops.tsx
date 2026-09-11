import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Bus, Navigation, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NearbyStop } from '@/hooks/use-routes';

interface NearbyStopsProps {
  stops: NearbyStop[];
  onStopClick: (stopId: number) => void;
}

export function NearbyStops({ stops, onStopClick }: NearbyStopsProps) {
  const { t } = useTranslation();

  return (
    <Card className="shadow-lg ring-1 ring-border/10 transition-all duration-300 hover:shadow-xl bg-background/70 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-medium flex gap-2 items-center">
          <Navigation className="h-5 w-5 text-primary" />
          {t('routes.nearbyStops')}
        </CardTitle>
        <CardDescription>{t('routes.nearbyStopsDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {stops.map((stop) => (
            <div 
              key={stop.id} 
              className="flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-background/60 transition-all border border-border/10 shadow-sm hover:shadow backdrop-blur-sm cursor-pointer"
              onClick={() => onStopClick(stop.id)}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">{stop.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {stop.distance} • 
                    <span className="ml-1">
                      {stop.routes.map((route, index) => (
                        <Badge 
                          key={index} 
                          variant="outline" 
                          className="inline-flex h-5 text-xs mx-0.5 bg-background/40"
                        >
                          {route}
                        </Badge>
                      ))}
                    </span>
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="p-0 h-8 w-8">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
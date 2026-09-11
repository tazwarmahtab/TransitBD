import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './card';
import { Button } from './button';
import { Input } from './input';
import { MapPin, Navigation, Clock, Calculator, Bus, Train } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { mockApi } from '@/lib/mock-api';
import { Separator } from './separator';

interface TripPlannerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface RouteOption {
  type: 'bus' | 'train';
  route: string;
  duration: number;
  fare: number;
  stops: number;
}

export function TripPlanner({ isOpen, onClose }: TripPlannerProps) {
  const { t } = useTranslation();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([]);

  const handlePlanTrip = async () => {
    if (!origin || !destination) return;
    
    setIsCalculating(true);
    try {
      const result = await mockApi.calculateFare(origin, destination);
      
      // Generate mock route options
      const options: RouteOption[] = [
        {
          type: 'bus',
          route: '7B',
          duration: 45,
          fare: result.fare,
          stops: 8
        },
        {
          type: 'train',
          route: '1A',
          duration: 30,
          fare: Math.round(result.fare * 1.5),
          stops: 4
        }
      ];
      
      setRouteOptions(options);
    } catch (error) {
      console.error('Error calculating fare:', error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setOrigin(`${position.coords.latitude}, ${position.coords.longitude}`);
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4"
        >
          <Card className="mx-auto max-w-lg shadow-lg">
            <CardHeader>
              <CardTitle>{t('planner.title')}</CardTitle>
              <CardDescription>{t('planner.description')}</CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="relative">
                <div className="absolute left-2 inset-y-0 flex items-center pointer-events-none">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <Input
                  type="text"
                  placeholder={t('planner.origin')}
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="pl-10"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 inset-y-0"
                  onClick={handleUseCurrentLocation}
                >
                  <Navigation className="h-4 w-4" />
                </Button>
              </div>

              <div className="relative">
                <div className="absolute left-2 inset-y-0 flex items-center pointer-events-none">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <Input
                  type="text"
                  placeholder={t('planner.destination')}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="pl-10"
                />
              </div>

              <AnimatePresence>
                {routeOptions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3"
                  >
                    <Separator />
                    
                    <div className="text-sm font-medium text-muted-foreground">
                      {t('planner.availableRoutes')}
                    </div>

                    {routeOptions.map((option, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Button
                          variant="outline"
                          className="w-full justify-start gap-4 h-auto py-3"
                        >
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            {option.type === 'bus' ? (
                              <Bus className="h-5 w-5 text-primary" />
                            ) : (
                              <Train className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex justify-between items-center mb-1">
                              <div className="font-medium">
                                {option.type === 'bus' ? t('transport.bus') : t('transport.train')} {option.route}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                ৳{option.fare}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {option.duration} min
                              </div>
                              <div>•</div>
                              <div>{option.stops} stops</div>
                            </div>
                          </div>
                        </Button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-between gap-4 pt-2">
                <Button variant="outline" onClick={onClose} className="flex-1">
                  {t('common.cancel')}
                </Button>
                <Button 
                  className="flex-1 gap-2" 
                  onClick={handlePlanTrip}
                  disabled={!origin || !destination || isCalculating}
                >
                  {isCalculating ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin" />
                      {t('planner.calculating')}
                    </>
                  ) : (
                    <>
                      <Calculator className="h-4 w-4" />
                      {t('planner.plan')}
                    </>
                  )}
                </Button>
              </div>

            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
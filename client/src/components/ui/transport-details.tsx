import { useState } from 'react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Clock, Map, CreditCard, Info, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from './button';
import { Card } from './card';

interface TransportDetailsProps {
  type: {
    id: number;
    name: string;
    baseRate: number | string;
    ratePerKm: number | string;
    icon: string;
  };
  latestTransport: {
    name: string;
    nextStop: string;
    eta: string;
    details: {
      route: string;
      fare: string;
      occupancy: number;
    };
  };
  isActive: boolean;
  isExpanded: boolean;
  onToggle: () => void;
}

export function TransportDetails({ 
  type, 
  latestTransport,
  isActive,
  isExpanded,
  onToggle 
}: TransportDetailsProps) {
  const { t, i18n } = useTranslation();
  const [showBengali, setShowBengali] = useState(false);

  const toggleLanguage = () => {
    setShowBengali(!showBengali);
    i18n.changeLanguage(showBengali ? 'en' : 'bn');
  };

  return (
    <Card className="overflow-hidden">
      <motion.div
        layout
        className="relative backdrop-blur-sm bg-background/70 p-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <motion.div layout="position" className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                {type.icon === 'bus' && <Users className="h-5 w-5 text-primary" />}
                {type.icon === 'train' && <Users className="h-5 w-5 text-primary" />}
                {type.icon === 'car' && <Users className="h-5 w-5 text-primary" />}
              </div>
              <div>
                <h3 className="font-medium">{latestTransport.name}</h3>
                <p className="text-sm text-muted-foreground">{latestTransport.nextStop}</p>
              </div>
            </motion.div>

            {isActive && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-between mt-3"
              >
                <div className="flex items-center text-xs text-primary gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>{latestTransport.eta} {t('common.minutes')}</span>
                </div>
                
                <Button variant="ghost" size="sm" onClick={onToggle}>
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </motion.div>
            )}
          </div>

          {!isActive && (
            <Button variant="ghost" size="sm" onClick={onToggle}>
              <Info className="h-4 w-4" />
            </Button>
          )}
        </div>

        <AnimatePresence>
          {isActive && isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ 
                opacity: 1, 
                height: "auto",
                transition: { duration: 0.2 }
              }}
              exit={{ 
                opacity: 0, 
                height: 0,
                transition: { duration: 0.15 }
              }}
              className="mt-4 pt-4 border-t"
            >
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      {t('transport.route')}
                    </div>
                    <div className="font-medium">
                      {showBengali ? 'উত্তরা উত্তর ↔ মতিঝিল' : latestTransport.details.route}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      {t('transport.fare')}
                    </div>
                    <div className="font-medium">
                      {showBengali ? '৳৩৫' : latestTransport.details.fare}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm text-muted-foreground">
                    {t('transport.occupancy')}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div 
                        className={cn(
                          "h-full rounded-full",
                          latestTransport.details.occupancy > 80 ? "bg-destructive" :
                          latestTransport.details.occupancy > 50 ? "bg-warning" :
                          "bg-success"
                        )}
                        initial={{ width: 0 }}
                        animate={{ width: `${latestTransport.details.occupancy}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                      />
                    </div>
                    <span className="text-sm font-medium">
                      {latestTransport.details.occupancy}%
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={toggleLanguage}
                    className="gap-2"
                  >
                    {showBengali ? 'English' : 'বাংলা'}
                  </Button>
                  
                  <Button 
                    size="sm"
                    className="gap-2"
                  >
                    <Map className="h-4 w-4" />
                    {t('transport.viewRoute')}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </Card>
  );
}
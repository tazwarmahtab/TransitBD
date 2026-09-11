import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bus, Car, Train, Bike, Map, Clock, MoreVertical, 
  Heart, Calendar, User, ChevronDown, ChevronUp, 
  Navigation 
} from "lucide-react";
import { AspectRatio } from "./aspect-ratio";
import { cn } from "@/lib/utils";

interface TransportCardProps {
  type: "bus" | "train" | "cng" | "bike" | string;
  id: string;
  title: string;
  time?: string;
  distance?: string;
  price?: string | number;
  expanded?: boolean;
  favorite?: boolean;
  stops?: string[];
  eta?: string;
  className?: string;
}

export function TransportCard({
  type,
  id,
  title,
  time,
  distance,
  price,
  expanded = false,
  favorite = false,
  stops = [],
  eta,
  className
}: TransportCardProps) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(expanded);
  const [isFavorite, setIsFavorite] = useState(favorite);

  const transportIcons = {
    bus: <Bus className="h-5 w-5" />,
    train: <Train className="h-5 w-5" />,
    cng: <Car className="h-5 w-5" />,
    bike: <Bike className="h-5 w-5" />,
  };

  const icon = transportIcons[type] || transportIcons.bus;
  
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };
  
  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <motion.div
      layout
      className={cn(
        "bg-card border border-border/40 rounded-xl overflow-hidden shadow-sm hover:shadow transition-all",
        isExpanded && "shadow",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <div 
        className="p-3 cursor-pointer" 
        onClick={toggleExpand}
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={cn(
              "flex items-center justify-center w-10 h-10 rounded-lg",
              type === "bus" && "bg-blue-100 text-blue-600", 
              type === "train" && "bg-purple-100 text-purple-600",
              type === "cng" && "bg-amber-100 text-amber-600",
              type === "bike" && "bg-green-100 text-green-600"
            )}>
              {icon}
            </div>
            
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-medium">{title}</span>
                <span className="text-xs px-1.5 py-0.5 bg-muted rounded-md">{id}</span>
              </div>
              
              {time && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{time}</span>
                  
                  {distance && (
                    <>
                      <span className="mx-1">•</span>
                      <Map className="h-3 w-3" />
                      <span>{distance}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {price && (
              <div className="text-right">
                <div className="font-semibold">৳{price}</div>
                {eta && <div className="text-xs text-muted-foreground">{eta}</div>}
              </div>
            )}
            
            <div className="flex flex-col items-center gap-2">
              <button 
                onClick={toggleFavorite}
                className={cn(
                  "rounded-full p-1.5 transition-colors",
                  isFavorite
                    ? "text-red-500 hover:text-red-600" 
                    : "text-muted-foreground hover:text-foreground"
                )}
                aria-label={isFavorite ? t('remove_favorite') : t('add_favorite')}
              >
                <Heart className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} />
              </button>
              
              <motion.button
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/50"
              >
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {isExpanded && stops && stops.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden bg-muted/30 border-t border-border/30"
          >
            <div className="p-3">
              <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                <Navigation className="h-4 w-4 text-primary" />
                <span>{t('route_stops', 'Route Stops')}</span>
              </div>
              
              <div className="space-y-1 pl-2">
                {stops.map((stop, index) => (
                  <div key={index} className="relative pl-6 py-1">
                    {/* Connecting line */}
                    {index < stops.length - 1 && (
                      <div className="absolute left-2.5 top-4 w-0.5 h-full -mt-2 bg-border"></div>
                    )}
                    
                    {/* Stop marker */}
                    <div className={cn(
                      "absolute left-0 top-2 w-5 h-5 rounded-full border-2 flex items-center justify-center",
                      index === 0 
                        ? "border-green-500 bg-green-100" 
                        : index === stops.length - 1 
                          ? "border-red-500 bg-red-100"
                          : "border-blue-500 bg-blue-50"
                    )}>
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        index === 0 
                          ? "bg-green-500" 
                          : index === stops.length - 1 
                            ? "bg-red-500"
                            : "bg-blue-500"
                      )}></div>
                    </div>
                    
                    <div className="text-sm">
                      {stop}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-around mt-4 pt-3 border-t border-border/30 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Today</span>
                </div>
                <div className="flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  <span>38 Passengers</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  <span>30 min</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
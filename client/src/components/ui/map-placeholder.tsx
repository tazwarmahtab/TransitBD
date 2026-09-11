import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Card } from "./card";
import { Toggle } from "./toggle";
import { Bus, Train, Car, Clock } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { cn } from "../../lib/utils";

// Type definitions
export interface TransportLocation {
  id: string;
  type: string;
  name: string;
  eta: string;
  nextStop: string;
  location: { lat: number; lng: number };
  details: {
    [key: string]: string;
  };
}

interface TransportType {
  id: number;
  name: string;
  baseRate: number;
  ratePerKm: number;
  icon: string;
}

const iconMap: Record<string, React.ReactNode> = {
  'BUS': <Bus className="h-4 w-4" />,
  'TRAIN': <Train className="h-4 w-4" />,
  'CNG': <Car className="h-4 w-4" />,
};

// Mock data for transport types
const TRANSPORT_TYPES: TransportType[] = [
  { id: 1, name: "BUS", baseRate: 20, ratePerKm: 2, icon: "bus" },
  { id: 2, name: "TRAIN", baseRate: 15, ratePerKm: 1.5, icon: "train" },
  { id: 3, name: "CNG", baseRate: 40, ratePerKm: 4, icon: "car" },
];

// Mock data for vehicles
const TRANSPORT_LOCATIONS: TransportLocation[] = [
  {
    id: "bus-route-1",
    type: "BUS",
    name: "Route 1 - Gulshan",
    eta: "5",
    nextStop: "Banani",
    location: { lat: 23.8103, lng: 90.4125 },
    details: {
      capacity: "70%",
      speed: "35 km/h",
      route: "Gulshan 1 → Banani → Mohakhali",
      fare: "৳25"
    }
  },
  {
    id: "train-route-1",
    type: "TRAIN",
    name: "Commuter Line",
    eta: "12",
    nextStop: "Kamalapur",
    location: { lat: 23.8150, lng: 90.4150 },
    details: {
      capacity: "85%",
      speed: "60 km/h",
      route: "Tongi → Kamalapur → Narayanganj",
      fare: "৳15"
    }
  },
  {
    id: "cng-1",
    type: "CNG",
    name: "CNG Auto 145",
    eta: "3",
    nextStop: "On demand",
    location: { lat: 23.8080, lng: 90.4100 },
    details: {
      status: "Available",
      rating: "4.5★",
      area: "Gulshan-Banani",
      fare: "৳40/km"
    }
  },
  {
    id: "bus-route-2",
    type: "BUS",
    name: "Route 6 - Mirpur",
    eta: "8",
    nextStop: "Farmgate",
    location: { lat: 23.8160, lng: 90.4200 },
    details: {
      capacity: "50%",
      speed: "28 km/h",
      route: "Mirpur 10 → Farmgate → Shahbagh",
      fare: "৳30"
    }
  },
];

// Format countdown timer display outside component to avoid hook ordering issues
const formatCountdown = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

// Get the soonest arrival for a transport type
const getLatestTransport = (type: string) => {
  return TRANSPORT_LOCATIONS
    .filter(t => t.type === type)
    .sort((a, b) => parseInt(a.eta) - parseInt(b.eta))[0];
};

export function MapPlaceholder() {
  const { t } = useTranslation();
  const [activeTransportTypes, setActiveTransportTypes] = useState<string[]>(["BUS", "TRAIN", "CNG"]);
  const [expandedType, setExpandedType] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<{ [key: string]: number }>({});

  // Toggle transport type visibility
  const handleToggleTransport = useCallback((type: string) => {
    setActiveTransportTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  }, []);

  // Initialize and update countdown timers
  useEffect(() => {
    const initialCountdown = TRANSPORT_LOCATIONS.reduce((acc, transport) => {
      acc[transport.id] = parseInt(transport.eta) * 60;
      return acc;
    }, {} as { [key: string]: number });

    setCountdown(initialCountdown);

    const timer = setInterval(() => {
      setCountdown(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (updated[key] > 0) {
            updated[key] -= 1;
          }
        });
        return updated;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  
  return (
    <div className="relative h-full w-full bg-zinc-900 flex flex-col">
      {/* Map Placeholder */}
      <div className="flex-1 relative bg-zinc-900 overflow-hidden">
        <div className="absolute inset-0">
          <div className="w-full h-full relative">
            {/* Map gradient background */}
            <div className="absolute inset-0 bg-gradient-to-b from-black to-zinc-900"></div>
            
            {/* Major roads */}
            <div className="absolute inset-0">
              {/* Horizontal roads */}
              <div className="absolute h-1.5 bg-zinc-600 top-1/4 left-0 right-0 shadow-md"></div>
              <div className="absolute h-2 bg-zinc-500 top-1/2 left-0 right-0 shadow-md"></div>
              <div className="absolute h-1.5 bg-zinc-600 top-3/4 left-0 right-0 shadow-md"></div>
              
              {/* Vertical roads */}
              <div className="absolute w-1.5 bg-zinc-600 top-0 bottom-0 left-1/4 shadow-md"></div>
              <div className="absolute w-2 bg-zinc-500 top-0 bottom-0 left-1/2 shadow-md"></div>
              <div className="absolute w-1.5 bg-zinc-600 top-0 bottom-0 left-3/4 shadow-md"></div>
            </div>
            
            {/* Subtle grid */}
            <div className="absolute inset-0 grid grid-cols-12 grid-rows-12 opacity-10">
              {Array(12).fill(0).map((_, i) => (
                <div key={`col-${i}`} className="border-r border-zinc-600 h-full"></div>
              ))}
              {Array(12).fill(0).map((_, i) => (
                <div key={`row-${i}`} className="border-b border-zinc-600 w-full"></div>
              ))}
            </div>
            
            {/* Street labels */}
            <div className="absolute top-[24%] left-[5%] text-[10px] font-medium text-white px-1 py-0.5 bg-zinc-800/90 rounded shadow">Gulshan Avenue</div>
            <div className="absolute top-[49%] left-[5%] text-[10px] font-medium text-white px-1 py-0.5 bg-zinc-800/90 rounded shadow">Kemal Ataturk Ave</div>
            <div className="absolute left-[24%] top-[5%] text-[10px] font-medium text-white px-1 py-0.5 bg-zinc-800/90 rounded shadow">Madani Avenue</div>
            <div className="absolute left-[49%] top-[5%] text-[10px] font-medium text-white px-1 py-0.5 bg-zinc-800/90 rounded shadow">Pragati Sarani</div>

            {/* District areas with subtle coloring */}
            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-white/5 rounded-lg border border-zinc-700"></div>
            <div className="absolute top-[50%] left-[55%] w-[30%] h-[20%] bg-white/5 rounded-lg border border-zinc-700"></div>
            <div className="absolute top-[60%] left-[15%] w-[20%] h-[25%] bg-white/5 rounded-lg border border-zinc-700"></div>
            
            {/* District labels */}
            <div className="absolute top-[25%] left-[23%] text-xs font-semibold text-zinc-300">Gulshan</div>
            <div className="absolute top-[60%] right-[25%] text-xs font-semibold text-zinc-300">Banani</div>
            <div className="absolute bottom-[20%] left-[20%] text-xs font-semibold text-zinc-300">Mohakhali</div>

            {/* Vehicle Markers */}
            {TRANSPORT_LOCATIONS
              .filter(transport => activeTransportTypes.includes(transport.type))
              .map((transport) => {
                // Calculate position based on lat/lng (simplified for placeholder)
                const left = ((transport.location.lng - 90.4) * 100) + 40;
                const top = ((transport.location.lat - 23.8) * 100) + 30;
                
                return (
                  <div 
                    key={transport.id} 
                    className={cn(
                      "absolute w-7 h-7 rounded-full flex items-center justify-center -mt-3.5 -ml-3.5 shadow-md transition-all border-2 border-zinc-800 z-20",
                      transport.type === "BUS" ? "bg-zinc-700" : 
                      transport.type === "TRAIN" ? "bg-zinc-600" : "bg-zinc-700"
                    )}
                    style={{ left: `${left}%`, top: `${top}%` }}
                  >
                    {transport.type === "BUS" && (
                      <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3.5 11a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h9a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5h-9Z"/>
                        <path d="M2.05 8a1.5 1.5 0 0 1 .168-.698l.62-1.241A2.5 2.5 0 0 1 5.172 5h5.656a2.5 2.5 0 0 1 2.334 1.061l.62 1.241A1.5 1.5 0 0 1 13.95 8H2.05ZM2.25 9h11.5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-.75.75H2.25a.75.75 0 0 1-.75-.75v-1.5A.75.75 0 0 1 2.25 9Z"/>
                        <path d="M14 13.25a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1-.75-.75v-.5a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 .75.75v.5ZM3.75 13.25a.75.75 0 0 1-.75.75h-.5a.75.75 0 0 1-.75-.75v-.5a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 .75.75v.5ZM14 2.75A.75.75 0 0 1 13.25 2H2.75a.75.75 0 0 1-.75.75v3.5A.75.75 0 0 1 2.75 7h10.5a.75.75 0 0 1 .75-.75v-3.5Z"/>
                      </svg>
                    )}
                    {transport.type === "TRAIN" && (
                      <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5.5 0v1H1a1 1 0 0 0-1 1v5h16V2a1 1 0 0 0-1-1h-4.5V0h-5ZM16 7H0v7a1 1 0 0 0 1 1h3.5c0 .13.048.246.119.338.075.096.172.162.268.162h6.226c.096 0 .193-.066.268-.162A.495.495 0 0 0 11.5 15H15a1 1 0 0 0 1-1V7Zm-9 1.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5Zm0 2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5ZM2 12.5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-1Z"/>
                      </svg>
                    )}
                    {transport.type === "CNG" && (
                      <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm6 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM6 4a1 1 0 0 0-1 1v3.9c0 .625.562 1.092 1.17.994C6.725 9.804 7.379 9.5 8 9.5s1.275.305 1.83.394A1.008 1.008 0 0 0 11 8.9V5a1 1 0 0 0-1-1H6Z"/>
                        <path d="M5 1.5a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h6a.5.5 0 0 0 .5-.5V2a.5.5 0 0 0-.5-.5H5Z"/>
                        <path d="M1.8 2.6A7.948 7.948 0 0 0 0 8c0 2.898 1.55 5.443 3.872 6.852.096.052.22.046.308-.015C4.27 14.77 4.318 14.656 4.258 14.55A6.952 6.952 0 0 1 3.04 8.9L3 8c0-2.275 1.092-4.297 2.778-5.568.14-.106.238-.255.188-.41-.05-.154-.196-.2-.334-.148C4.212 2.397 2.967 3.38 1.8 2.6h-.1Zm12.3 0a7.97 7.97 0 0 1 1.8 5.4c0 2.898-1.55 5.443-3.872 6.852-.096.052-.22.046-.308-.015-.09-.066-.138-.18-.078-.287A6.952 6.952 0 0 0 12.96 8.9l.04-.9c0-2.275-1.092-4.297-2.778-5.568-.14-.106-.238-.255-.188-.41.05-.154.196-.2.334-.148C11.788 2.397 13.033 3.38 14.1 2.6Z"/>
                      </svg>
                    )}
                  </div>
                );
              })}
              
            {/* User location */}
            <div className="absolute left-1/2 top-1/2 z-30">
              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md border-2 border-zinc-300 -ml-2.5 -mt-2.5">
                <div className="w-1.5 h-1.5 bg-zinc-800 rounded-full"></div>
              </div>
              <div className="w-10 h-10 bg-white/20 rounded-full -ml-5 -mt-10 absolute animate-ping"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Transport Legend */}
      <Card className="mx-3 mb-3 mt-2 p-3 bg-zinc-900/95 border border-zinc-800 shadow-lg rounded-xl overflow-hidden">
        <div className="space-y-2">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium text-sm text-zinc-300">{t('map.transportModes') || 'Available Transport'}</h3>
            <div className="text-[10px] text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-full">
              {TRANSPORT_LOCATIONS.filter(t => activeTransportTypes.includes(t.type)).length} vehicles
            </div>
          </div>
          
          <div className="flex flex-col gap-1.5">
            {TRANSPORT_TYPES.map((type) => {
              const latestTransport = getLatestTransport(type.name);
              const typeColor = type.name === "BUS" ? "bg-zinc-600" : 
                                type.name === "TRAIN" ? "bg-zinc-700" : "bg-zinc-600";
              const typeBgColor = type.name === "BUS" ? "bg-zinc-800" : 
                                  type.name === "TRAIN" ? "bg-zinc-800" : "bg-zinc-800";
              const typeTextColor = type.name === "BUS" ? "text-zinc-300" : 
                                   type.name === "TRAIN" ? "text-zinc-300" : "text-zinc-300";
              const activeBgColor = type.name === "BUS" ? "bg-zinc-700" : 
                                   type.name === "TRAIN" ? "bg-zinc-700" : "bg-zinc-700";
                                   
              return (
                <Collapsible
                  key={type.id}
                  open={expandedType === type.name}
                  onOpenChange={(open) => setExpandedType(open ? type.name : null)}
                >
                  <CollapsibleTrigger asChild>
                    <Toggle
                      pressed={activeTransportTypes.includes(type.name)}
                      onPressedChange={() => handleToggleTransport(type.name)}
                      size="sm"
                      aria-label={`Toggle ${type.name}`}
                      className={cn(
                        "flex items-center justify-between w-full px-3 py-2 rounded-lg transition-colors border border-zinc-700",
                        activeTransportTypes.includes(type.name) 
                          ? `${activeBgColor} ${typeTextColor} hover:bg-zinc-600` 
                          : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <div className={cn("w-5 h-5 rounded-full flex items-center justify-center", typeColor)}>
                          {iconMap[type.name]}
                        </div>
                        <span className="text-xs font-medium">{type.name}</span>
                      </div>
                      {latestTransport && (
                        <div className="flex items-center gap-1 text-xs">
                          <Clock className="h-3 w-3" />
                          <span className="tabular-nums font-medium">
                            {formatCountdown(countdown[latestTransport.id] || 0)}
                          </span>
                        </div>
                      )}
                    </Toggle>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="mt-1.5 space-y-1">
                      {TRANSPORT_LOCATIONS
                        .filter(transport => transport.type === type.name)
                        .map(transport => (
                          <div
                            key={transport.id}
                            className={cn(
                              "ml-3 mr-1 p-2.5 rounded-lg text-xs space-y-1.5 border-l-2",
                              "bg-zinc-800",
                              "border-zinc-600"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-zinc-300">{transport.name}</span>
                              <span className={cn("px-1.5 py-0.5 rounded-full font-medium text-white text-[10px]", "bg-zinc-700")}>
                                {formatCountdown(countdown[transport.id] || 0)}
                              </span>
                            </div>
                            <div className="flex items-center text-zinc-400">
                              <svg className="w-3 h-3 mr-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 13V8M12 16V15.5M7.86 7.8a10 10 0 1 1 8.28 0M12 4V2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              <span className="">{transport.nextStop}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-x-3 gap-y-1 mt-2 text-[10px]">
                              {Object.entries(transport.details).map(([key, value]) => (
                                <div key={key} className="flex justify-between items-center">
                                  <span className="text-zinc-500 capitalize">{key}</span>
                                  <span className="font-medium text-zinc-300">{value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
}
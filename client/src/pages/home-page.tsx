import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { MapPin, X, CreditCard, Plus, Calculator, Clock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

// Import necessary types and functions
import { cn } from "../lib/utils";
import { SearchBar } from "../components/ui/search-bar";
import { Button } from "../components/ui/button";
import { LiveMap } from "../components/ui/live-map";
import { ServiceAlert } from "../components/ui/service-alert";
import { TransportDetails } from "../components/ui/transport-details";
import { Card, CardContent } from "../components/ui/card";
import { TripPlanner } from "../components/ui/trip-planner";

// Import the preload functions for code optimization
import { preloadRoutesComponents, preloadProfileComponents } from "../components/lazy-components";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "../hooks/use-auth";

// Define mock transport types for the UI (will be replaced with API data in production)
const TRANSPORT_TYPES: Array<{
  id: number;
  name: string;
  baseRate: number | string;
  ratePerKm: number | string;
  icon: string;
}> = [
  { id: 1, name: "BUS", baseRate: 20, ratePerKm: 2, icon: "bus" },
  { id: 2, name: "TRAIN", baseRate: 15, ratePerKm: 1.5, icon: "train" },
  { id: 3, name: "CNG", baseRate: 40, ratePerKm: 4, icon: "car" },
];

const HomePage = () => {
  const { t } = useTranslation();
  const [showMap, setShowMap] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [activeTransport, setActiveTransport] = useState<string | null>(null);
  const [serviceAlert, setServiceAlert] = useState({
    show: false,
    message: ""
  });

  // State for expanded transport cards
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const [showTripPlanner, setShowTripPlanner] = useState(false);
  const { user } = useAuth();

  // Define transit card type
  interface TransitCard {
    balance: number;
  }
  
  // Get card balance
    const { data: transitCard } = useQuery<TransitCard>({
      queryKey: ["transitCard"],
      queryFn: async () => {
        const response = await apiRequest("GET", "/api/transit-card");
        return response.json();
      },
      enabled: !!user
    });

  const toggleMenu = () => setShowMenu(!showMenu);

  const handleSearch = (query: string) => {
    console.log("Searching for:", query);
  };

  // Preload components for faster navigation
  useEffect(() => {
    preloadRoutesComponents();
    preloadProfileComponents();
  }, []);

  // Mock function to get latest transport info
  const getLatestTransport = (type: string) => ({
    name: `${type} Line 7B`,
    nextStop: "Gulshan 1",
    eta: "5",
    details: {
      route: "Uttara North ↔ Motijheel",
      fare: "৳35",
      occupancy: 65
    }
  });

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Full-screen map as background */}
      <div className="fixed inset-0 z-0">
        <LiveMap 
          className="w-full h-full"
          showTraffic={true}
          showBusStops={true} 
          showTrainStations={true}
          showLiveVehicles={true}
          showUserLocation={true}
          onLocationSelected={(location) => {
            console.log("Selected location:", location);
          }}
        />
      </div>

      {/* Floating UI elements */}
      <div className="relative z-10">
        {/* Search bar */}
        <div className="fixed top-20 left-0 right-0 px-4 mx-auto max-w-3xl">
          <div className="backdrop-blur-sm bg-background/70 rounded-2xl shadow-lg ring-1 ring-border/40 p-2">
            <SearchBar 
              onSearch={handleSearch}
              onMenuClick={toggleMenu}
              className="w-full"
            />
          </div>
        </div>

        {user && transitCard && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed top-36 left-0 right-0 px-4 mx-auto max-w-3xl"
          >
            <Card className="backdrop-blur-sm bg-background/70">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{t('wallet.balance')}</p>
                    <p className="text-lg font-semibold">৳{transitCard.balance}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/wallet">
                    <Plus className="h-4 w-4 mr-2" />
                    {t('wallet.topUp')}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Service alerts */}
        <AnimatePresence>
          {serviceAlert.show && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-36 left-0 right-0 px-4 mx-auto max-w-3xl"
            >
              <ServiceAlert
                message={serviceAlert.message}
                routeId="7B"
                onDismiss={() => setServiceAlert({ ...serviceAlert, show: false })}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Transport cards */}
        <div className="fixed top-44 left-0 right-0 px-4 mx-auto max-w-3xl">
          <div className="space-y-3">
            {TRANSPORT_TYPES.map((type) => {
              const latestTransport = getLatestTransport(type.name);
              const isActive = activeTransport === type.name;
              const isExpanded = expandedCard === type.name;

              return (
                <TransportDetails
                  key={type.name}
                  type={type}
                  latestTransport={latestTransport}
                  isActive={isActive}
                  isExpanded={isExpanded}
                  onToggle={() => {
                    setActiveTransport(isActive ? null : type.name);
                    setExpandedCard(isExpanded ? null : type.name);
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Trip planner FAB */}
        <motion.div 
          className="fixed bottom-36 right-4 z-50"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Button
            size="lg"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setShowTripPlanner(true)}
          >
            <Calculator className="h-6 w-6" />
          </Button>
        </motion.div>

        {/* Trip planner */}
        <TripPlanner 
          isOpen={showTripPlanner} 
          onClose={() => setShowTripPlanner(false)} 
        />

        {/* Map/AR view toggle */}
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-10">
          <div className="inline-flex rounded-full shadow-lg overflow-hidden backdrop-blur-sm bg-background/70 p-0.5 ring-1 ring-border/40">
            <Button 
              variant="ghost"
              size="sm"
              className={cn(
                "rounded-full h-9 px-4 text-xs font-medium transition-all",
                showMap ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setShowMap(true)}
            >
              <MapPin className="h-4 w-4 mr-1.5" />
              {t("map.liveMap")}
            </Button>
            <Button 
              variant="ghost"
              size="sm"
              className={cn(
                "rounded-full h-9 px-4 text-xs font-medium transition-all",
                !showMap ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setShowMap(false)}
            >
              <svg className="h-4 w-4 mr-1.5" viewBox="0 0 24 24">
                <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18.5L9 17l-6 3V7l6-3l6 3l6-3v4.5"/>
                <path fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" d="M14.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0"/>
                <path fill="currentColor" d="M17 12h.01"/>
              </svg>
              {t("map.arView")}
            </Button>
          </div>
        </div>
      </div>

      {/* Side menu */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            onClick={toggleMenu}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 h-full w-80 max-w-[80vw] bg-background shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col h-full">
                <div className="p-4 border-b">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold">{t("common.menu")}</h2>
                    <Button variant="ghost" size="icon" onClick={toggleMenu}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <nav className="flex-1 overflow-auto py-4">
                  {/* Menu items */}
                </nav>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HomePage;

import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { LiveMap } from "@/components/ui/live-map";
import { RouteSearch } from "@/components/ui/route-search";
import { RouteCard } from "@/components/ui/route-card";
import { RouteDetail } from "@/components/ui/route-detail";
import { NearbyStops } from "@/components/ui/nearby-stops";
import { NearestRoutes } from "@/components/ui/nearest-routes";
import { 
  Map, 
  MapPin, 
  Navigation, 
  Clock, 
  Route as RouteIcon,
  Bus,
  Train,
  Layers,
  RefreshCcw,
  Search
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useRoutes, ExtendedRoute, RouteVehicle } from "@/hooks/use-routes";

export default function RoutesPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useState<any>(null);
  const [selectedRoute, setSelectedRoute] = useState<ExtendedRoute | null>(null);
  const [activeTab, setActiveTab] = useState("buses");
  const [selectedStopId, setSelectedStopId] = useState<number | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  
  // Get routes data from our custom hook
  const { 
    routes, 
    nearbyStops, 
    getVehiclesForRoute, 
    allVehicles, 
    isLoading 
  } = useRoutes();

  // Get user's current location
  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      console.error("Geolocation is not supported by this browser.");
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      position => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      error => {
        console.error("Error getting location:", error);
      }
    );
  }, []);

  // Get location on page load
  useEffect(() => {
    getUserLocation();
  }, [getUserLocation]);

  // Handle route search
  const handleSearch = (params: any) => {
    setSearchParams(params);
    setActiveTab("search");
  };

  // Handle route selection
  const handleRouteSelect = (routeId: number) => {
    const selected = routes.find(r => r.id === routeId);
    if (selected) {
      setSelectedRoute(selected);
    }
  };

  // Handle nearby stop selection
  const handleStopSelect = (stopId: number) => {
    setSelectedStopId(stopId);
    // In a real app, this would fetch routes for this stop
    // and open a detailed view
  };

  // Get vehicles for the selected route
  const selectedRouteVehicles = selectedRoute 
    ? getVehiclesForRoute(selectedRoute.id) 
    : [];

  return (
    <div className="container mx-auto px-4 pb-6">
      {/* Fixed search bar at top */}
      <div className="fixed top-0 left-0 right-0 bg-background/80 backdrop-blur-md border-b border-border/20 z-10 px-4 pt-20 pb-4">
        <div className="max-w-3xl mx-auto">
          <RouteSearch onSearch={handleSearch} />
        </div>
      </div>
      <div className="h-[180px]" />
      
      {/* Main content area */}
      <div className="max-w-3xl mx-auto">
        {selectedRoute ? (
          /* Route detail view */
          <RouteDetail 
            route={selectedRoute} 
            vehicles={selectedRouteVehicles}
            onClose={() => setSelectedRoute(null)}
          />
        ) : (
          /* Routes list view with simplified tabs */
          <div className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="buses" className="gap-2">
                  <Bus className="h-4 w-4" />
                  {t('routes.nearestBuses')}
                </TabsTrigger>
                <TabsTrigger value="search" className="gap-2">
                  <Search className="h-4 w-4" />
                  {t('routes.search')}
                </TabsTrigger>
                <TabsTrigger value="map" className="gap-2">
                  <Map className="h-4 w-4" />
                  {t('routes.map')}
                </TabsTrigger>
              </TabsList>
              
              {/* Buses tab (default) - Nearest buses */}
              <TabsContent value="buses" className="space-y-4">
                {/* Larger map at the top */}
                <Card className="shadow-md overflow-hidden">
                  <div className="h-56">
                    <LiveMap 
                      showUserLocation={true}
                      vehicles={allVehicles}
                      showBusStops={true}
                      className="w-full h-full"
                    />
                  </div>
                  
                  <CardContent className="py-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium">{t('routes.yourLocation')}</h3>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={getUserLocation}
                      >
                        <Navigation className="h-3.5 w-3.5" />
                        {t('routes.update')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Nearest bus routes with ETAs */}
                <NearestRoutes 
                  onRouteSelect={handleRouteSelect}
                  onStopSelect={handleStopSelect}
                  userLocation={userLocation}
                />
                
                {/* Nearby bus stops section */}
                <NearbyStops 
                  stops={nearbyStops} 
                  onStopClick={handleStopSelect} 
                />
              </TabsContent>
              
              {/* Search results tab */}
              <TabsContent value="search" className="space-y-4">
                {searchParams ? (
                  <>
                    <div className="flex justify-between items-center pb-2 border-b border-border/20">
                      <div>
                        <h3 className="font-medium">{t('routes.searchResults')}</h3>
                        {searchParams.from && searchParams.to && (
                          <p className="text-sm text-muted-foreground">
                            {searchParams.from} → {searchParams.to}
                          </p>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {routes.length} {t('routes.routesFound')}
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {routes.map((route) => (
                        <RouteCard 
                          key={route.id} 
                          route={route} 
                          onClick={handleRouteSelect} 
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <Card className="text-center p-6">
                    <CardContent className="pt-3">
                      <Search className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
                      <CardTitle className="mb-2">
                        {t('routes.noSearchYet')}
                      </CardTitle>
                      <CardDescription>
                        {t('routes.searchDescription')}
                      </CardDescription>
                    </CardContent>
                  </Card>
                )}
                
                <Card className="shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg font-medium flex gap-2 items-center">
                      <Layers className="h-5 w-5 text-primary" />
                      {t('routes.busCategories')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <Button variant="outline" className="justify-start gap-2 h-auto py-2">
                        <div className="h-3 w-3 rounded-full bg-[#f44336]"></div>
                        <div className="text-left">
                          <div className="font-medium text-sm">{t('routes.acBus')}</div>
                        </div>
                      </Button>
                      <Button variant="outline" className="justify-start gap-2 h-auto py-2">
                        <div className="h-3 w-3 rounded-full bg-[#4caf50]"></div>
                        <div className="text-left">
                          <div className="font-medium text-sm">{t('routes.standardBus')}</div>
                        </div>
                      </Button>
                      <Button variant="outline" className="justify-start gap-2 h-auto py-2">
                        <div className="h-3 w-3 rounded-full bg-[#ff9800]"></div>
                        <div className="text-left">
                          <div className="font-medium text-sm">{t('routes.miniBus')}</div>
                        </div>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              {/* Map tab - Simplified */}
              <TabsContent value="map">
                <Card className="shadow-md overflow-hidden">
                  <div className="h-[400px]">
                    <LiveMap 
                      showUserLocation={true}
                      vehicles={allVehicles}
                      showBusStops={true}
                      showTrainStations={true}
                      showTraffic={true}
                      className="w-full h-full"
                    />
                  </div>
                  <CardContent className="py-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium">{t('routes.liveTransport')}</h3>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={getUserLocation}>
                          <Navigation className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <RefreshCcw className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <Separator className="my-3" />
                    
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">{t('routes.nearbyVehicles')}</h4>
                      {allVehicles.slice(0, 4).map(vehicle => (
                        <div key={vehicle.id} className="flex justify-between items-center text-sm p-2 border border-border/10 rounded-md">
                          <div className="flex items-center gap-2">
                            {vehicle.type === 'BUS' ? 
                              <Bus className="h-4 w-4 text-[#009688]" /> : 
                              <Train className="h-4 w-4 text-[#673ab7]" />
                            }
                            <span>#{vehicle.id}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{vehicle.eta || '10 min'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}

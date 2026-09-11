import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  GoogleMap,
  useLoadScript,
  InfoWindow,
  CircleF,
  TrafficLayer,
  MarkerF,
  Libraries
} from "@react-google-maps/api";
import { Loader2, Navigation as NavigationIcon } from 'lucide-react';

// Define libraries constant
const GOOGLE_MAPS_LIBRARIES: Libraries = ["places", "geometry", "drawing"];

// Default map options
const DEFAULT_CENTER = { lat: 23.8103, lng: 90.4125 }; // Dhaka
const DEFAULT_ZOOM = 12;

interface LiveMapProps {
  vehicles?: Array<{
    id: number;
    location: { lat: number; lng: number };
    type: string;
  }>;
  showTraffic?: boolean;
  showBusStops?: boolean;
  showTrainStations?: boolean;
  showLiveVehicles?: boolean;
  showUserLocation?: boolean;
  className?: string;
  onMarkerClick?: (vehicleId: number) => void;
  onLocationSelected?: (location: {lat: number, lng: number}) => void;
}

export function LiveMap({ 
  vehicles = [], 
  showTraffic = false, 
  showBusStops = false,
  showTrainStations = false,
  showLiveVehicles = true,
  showUserLocation = true,
  className = "",
  onMarkerClick,
  onLocationSelected
}: LiveMapProps) {
  const [selectedVehicle, setSelectedVehicle] = useState<number | null>(null);
  const [mapInstance, setMapInstance] = useState<google.maps.Map | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationAccuracy, setLocationAccuracy] = useState<number>(50);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Mock data for bus stops and train stations
  const busStops = [
    { id: 1, name: "Gulshan 1", location: { lat: 23.780, lng: 90.415 } },
    { id: 2, name: "Gulshan 2", location: { lat: 23.795, lng: 90.420 } },
    { id: 3, name: "Banani", location: { lat: 23.793, lng: 90.405 } }
  ];

  const trainStations = [
    { id: 1, name: "Kamalapur", location: { lat: 23.730, lng: 90.425 } },
    { id: 2, name: "Airport", location: { lat: 23.850, lng: 90.410 } }
  ];
  
  // Add mock vehicle data if none is provided
  const mockVehicles = [
    { id: 101, type: "BUS", location: { lat: 23.785, lng: 90.405 } },
    { id: 102, type: "BUS", location: { lat: 23.795, lng: 90.415 } },
    { id: 103, type: "TRAIN", location: { lat: 23.760, lng: 90.420 } }
  ];
  
  // Use provided vehicles or mock data if empty
  const displayVehicles = vehicles.length > 0 ? vehicles : mockVehicles;

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string,
    libraries: GOOGLE_MAPS_LIBRARIES
  });

  const mapOptions = useMemo(() => ({
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
    disableDefaultUI: false,
    clickableIcons: false,
    styles: [
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "off" }]
      }
    ]
  }), []);

  const onLoad = useCallback((map: google.maps.Map) => {
    setMapInstance(map);
  }, []);

  const onUnmount = useCallback(() => {
    // Clean up location tracking
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    
    setMapInstance(null);
  }, [watchId]);

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (onLocationSelected && e.latLng) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      onLocationSelected({ lat, lng });
    }
  }, [onLocationSelected]);
  
  // Function to start tracking user location
  const startLocationTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }
    
    // Clear previous watch if exists
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
    }
    
    const id = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude: lat, longitude: lng, accuracy } = position.coords;
        setUserLocation({ lat, lng });
        setLocationAccuracy(accuracy);
        setLocationError(null);
        
        // Update the map center to user location if this is the first location update
        if (mapInstance && !userLocation) {
          mapInstance.panTo({ lat, lng });
          mapInstance.setZoom(16); // Zoom in to user location
        }
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location permission denied");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Location information is unavailable");
            break;
          case error.TIMEOUT:
            setLocationError("Location request timed out");
            break;
          default:
            setLocationError("An unknown error occurred");
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,        // Accept positions up to 10 seconds old
        timeout: 10000            // Wait up to 10 seconds for a position
      }
    );
    
    setWatchId(id);
  }, [mapInstance, userLocation, watchId]);
  
  // Start location tracking when map is loaded and component mounts
  useEffect(() => {
    // Only start tracking if map is loaded and we haven't already started tracking
    if (mapInstance && showUserLocation && watchId === null) {
      startLocationTracking();
    }
    
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [mapInstance, showUserLocation, startLocationTracking, watchId]);

  if (loadError) {
    return <div>Error loading maps</div>;
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <GoogleMap
        mapContainerClassName={`w-full h-full ${className}`}
        options={mapOptions}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={handleMapClick}
      >
        {/* Traffic layer if enabled */}
        {showTraffic && <TrafficLayer />}

        {/* Show vehicles if enabled */}
        {showLiveVehicles && displayVehicles.map((vehicle) => (
          <MarkerF
            key={`vehicle-${vehicle.id}`}
            position={vehicle.location}
            icon={{
              path: vehicle.type === 'BUS' ? 'M8 6v6M16 6v6M3 9h18M3 15h18M3 4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4z' : 'M3 4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4zM11 2v20M20 8H8M20 16H8',
              fillColor: vehicle.type === 'BUS' ? '#009688' : '#673ab7',
              fillOpacity: 1,
              strokeColor: '#FFFFFF',
              strokeWeight: 2,
              scale: 1.2,
              anchor: new google.maps.Point(12, 12)
            }}
            onClick={() => {
              setSelectedVehicle(vehicle.id);
              onMarkerClick?.(vehicle.id);
            }}
          />
        ))}

        {/* Show bus stops if enabled */}
        {showBusStops && busStops.map((stop) => (
          <MarkerF
            key={`bus-stop-${stop.id}`}
            position={stop.location}
            icon={{
              url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
              scaledSize: new window.google.maps.Size(24, 24)
            }}
            title={stop.name}
          />
        ))}

        {/* Show train stations if enabled */}
        {showTrainStations && trainStations.map((station) => (
          <MarkerF
            key={`train-station-${station.id}`}
            position={station.location}
            icon={{
              url: 'https://maps.google.com/mapfiles/ms/icons/purple-dot.png',
              scaledSize: new window.google.maps.Size(28, 28)
            }}
            title={station.name}
          />
        ))}

        {/* User location marker */}
        {showUserLocation && userLocation && (
          <>
            <MarkerF
              position={userLocation}
              icon={{
                path: google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: "#4285F4",
                fillOpacity: 1,
                strokeColor: "#FFFFFF",
                strokeWeight: 2
              }}
              title="Your Location"
              zIndex={1000}
            />
            <CircleF
              center={userLocation}
              radius={locationAccuracy}
              options={{
                fillColor: "#4285F480",
                fillOpacity: 0.2,
                strokeColor: "#4285F4",
                strokeOpacity: 0.5,
                strokeWeight: 1
              }}
            />
          </>
        )}

        {/* InfoWindow shows when a vehicle is selected */}
        {selectedVehicle && (
          <InfoWindow
            position={displayVehicles.find(v => v.id === selectedVehicle)?.location}
            onCloseClick={() => setSelectedVehicle(null)}
          >
            <div className="p-1">
              <h3 className="text-sm font-medium">Vehicle {selectedVehicle}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {displayVehicles.find(v => v.id === selectedVehicle)?.type || 'Unknown'} vehicle
              </p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Location Button - Positioned to avoid overlap with Google Maps UI elements */}
      {showUserLocation && (
        <div className="absolute bottom-32 right-4 z-10 flex flex-col space-y-3">
          <button
            onClick={() => {
              if (userLocation && mapInstance) {
                mapInstance.panTo(userLocation);
                mapInstance.setZoom(16);
              } else {
                startLocationTracking();
              }
            }}
            className="w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm shadow-lg 
                      flex items-center justify-center border border-border/20 
                      hover:bg-background transition-colors"
            aria-label="Go to current location"
          >
            <NavigationIcon className="w-5 h-5 text-primary" />
          </button>
        </div>
      )}

      {/* Error Message */}
      {locationError && (
        <div className="absolute top-5 left-0 right-0 mx-auto max-w-md z-10 px-4">
          <div className="bg-destructive/90 text-destructive-foreground px-4 py-2 rounded-md text-sm backdrop-blur-sm shadow-lg">
            {locationError}
          </div>
        </div>
      )}
    </div>
  );
}
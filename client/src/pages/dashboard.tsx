import React from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Navigation } from "@/components/ui/navigation";
import { GoogleMap, useLoadScript, MarkerF } from "@react-google-maps/api";
import { MapLegend, NearbyTransport } from "@/components/ui/map-legend";
import { useTranslation } from "@/lib/i18n";
import { TransportType } from "@shared/schema";

const center = { lat: 23.8103, lng: 90.4125 }; // Dhaka coordinates
const mapOptions = {
  disableDefaultUI: true,
  styles: [
    {
      featureType: "all",
      elementType: "labels.text.fill",
      stylers: [{ color: "#6b7280" }],
    },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: "#dbeafe" }],
    },
  ],
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useTranslation();
  const [activeTransportTypes, setActiveTransportTypes] = React.useState<string[]>([
    "BUS", "TRAIN", "CNG"
  ]);
  const [countdown, setCountdown] = React.useState<{ [key: string]: number }>({});

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  // Mock data with correct types
  const transportTypes: TransportType[] = [
    { id: 1, name: "BUS", baseRate: 20, ratePerKm: 2, icon: "bus" },
    { id: 2, name: "TRAIN", baseRate: 15, ratePerKm: 1.5, icon: "train" },
    { id: 3, name: "CNG", baseRate: 40, ratePerKm: 4, icon: "car" },
  ];

  const nearbyTransports: NearbyTransport[] = [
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
  ].sort((a, b) => parseInt(a.eta) - parseInt(b.eta));

  // Initialize and update countdown timers
  React.useEffect(() => {
    const initialCountdown = nearbyTransports.reduce((acc, transport) => {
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

  React.useEffect(() => {
    if (!user) {
      setLocation("/auth");
    }
  }, [user, setLocation]);

  if (!user || !isLoaded) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="h-screen pt-16 relative">
        <GoogleMap
          zoom={14}
          center={center}
          mapContainerClassName="w-full h-full"
          options={mapOptions}
        >
          {nearbyTransports
            .filter(transport => activeTransportTypes.includes(transport.type))
            .map((transport) => (
              <MarkerF
                key={transport.id}
                position={{ lat: center.lat + Math.random() * 0.01, lng: center.lng + Math.random() * 0.01 }}
                icon={{
                  url: `/icons/${transport.type.toLowerCase()}.svg`,
                  scaledSize: new window.google.maps.Size(32, 32),
                }}
              />
            ))}
        </GoogleMap>

        <MapLegend
          transportTypes={transportTypes}
          onToggleMode={(type) => {
            setActiveTransportTypes(prev =>
              prev.includes(type)
                ? prev.filter(t => t !== type)
                : [...prev, type]
            );
          }}
          activeTypes={activeTransportTypes}
          nearbyTransports={nearbyTransports}
          countdown={countdown}
        />
      </div>
    </div>
  );
}
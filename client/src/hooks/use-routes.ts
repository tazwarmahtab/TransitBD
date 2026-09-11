import { useQuery } from '@tanstack/react-query';
import { Route } from '@shared/schema';
import { useState, useEffect } from 'react';

// Mock data for development - would be replaced with real API calls
const mockRoutes = [
  {
    id: 1,
    name: "Uttara - Motijheel",
    startLocation: { 
      lat: 23.8623, 
      lng: 90.3996, 
      name: "Uttara Sector 13" 
    },
    endLocation: { 
      lat: 23.7254, 
      lng: 90.4173, 
      name: "Motijheel" 
    },
    transportType: "BUS",
    fare: "৳35",
    distance: "22 km",
    duration: "55 min",
    departureTimes: ["08:00", "08:30", "09:00", "09:30", "10:00"],
    occupancy: 65
  },
  {
    id: 2,
    name: "Gulshan - Dhanmondi",
    startLocation: { 
      lat: 23.7925, 
      lng: 90.4078, 
      name: "Gulshan 1" 
    },
    endLocation: { 
      lat: 23.7465, 
      lng: 90.3762, 
      name: "Dhanmondi 32" 
    },
    transportType: "BUS",
    fare: "৳30",
    distance: "9 km",
    duration: "40 min",
    departureTimes: ["07:45", "08:15", "08:45", "09:15", "09:45"],
    occupancy: 40
  },
  {
    id: 3,
    name: "Airport - Kamalapur",
    startLocation: { 
      lat: 23.8452, 
      lng: 90.4008, 
      name: "Airport Railway Station" 
    },
    endLocation: { 
      lat: 23.7316, 
      lng: 90.4265, 
      name: "Kamalapur Railway Station" 
    },
    transportType: "TRAIN",
    fare: "৳15",
    distance: "16 km",
    duration: "25 min",
    departureTimes: ["06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00"],
    occupancy: 80
  }
];

// Mock vehicle data
const mockVehicles = [
  { 
    id: 101, 
    type: "BUS", 
    routeId: 1,
    location: { lat: 23.8376, lng: 90.4030 },
    eta: "10 min",
    occupancy: 60
  },
  { 
    id: 102, 
    type: "BUS", 
    routeId: 1,
    location: { lat: 23.7782, lng: 90.4082 },
    eta: "25 min",
    occupancy: 40
  },
  { 
    id: 103, 
    type: "BUS", 
    routeId: 2,
    location: { lat: 23.7736, lng: 90.3922 },
    eta: "8 min",
    occupancy: 75
  },
  { 
    id: 104, 
    type: "TRAIN", 
    routeId: 3,
    location: { lat: 23.7826, lng: 90.4148 },
    eta: "12 min",
    occupancy: 90
  }
];

// Nearby bus stops for the current location (mock data for now)
const mockNearbyStops = [
  { id: 1, name: "Gulshan 1", location: { lat: 23.780, lng: 90.415 }, distance: "0.5 km", routes: ["1A", "2B", "6C"] },
  { id: 2, name: "Banani", location: { lat: 23.793, lng: 90.405 }, distance: "1.2 km", routes: ["3A", "4B"] },
  { id: 3, name: "Mohakhali", location: { lat: 23.779, lng: 90.406 }, distance: "2.0 km", routes: ["1A", "5C"] },
];

export interface ExtendedRoute {
  id: number;
  name: string;
  startLocation: { lat: number; lng: number; name: string };
  endLocation: { lat: number; lng: number; name: string };
  transportType: string;
  fare: string;
  distance: string;
  duration: string;
  departureTimes: string[];
  occupancy: number;
}

export interface RouteVehicle {
  id: number;
  type: string;
  routeId: number;
  location: { lat: number; lng: number };
  eta?: string;
  occupancy?: number;
}

export interface NearbyStop {
  id: number;
  name: string;
  location: { lat: number; lng: number };
  distance: string;
  routes: string[];
}

export function useRoutes() {
  // Fetch routes from the API
  const { 
    data: apiRoutes = [], 
    isLoading: isRoutesLoading,
    error: routesError
  } = useQuery<Route[]>({
    queryKey: ['/api/routes'],
  });

  // Merge mock data with API data (for development)
  // In production, this would be replaced with proper API calls
  const routes: ExtendedRoute[] = mockRoutes;
  
  // Return nearby stops
  const nearbyStops: NearbyStop[] = mockNearbyStops;
  
  // Function to get vehicles for a specific route
  const getVehiclesForRoute = (routeId: number): RouteVehicle[] => {
    return mockVehicles.filter(vehicle => vehicle.routeId === routeId);
  };
  
  // Return all vehicles
  const allVehicles: RouteVehicle[] = mockVehicles;
  
  return {
    routes,
    nearbyStops,
    getVehiclesForRoute,
    allVehicles,
    isLoading: isRoutesLoading,
    error: routesError
  };
}
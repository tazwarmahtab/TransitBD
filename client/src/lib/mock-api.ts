// Mock data types
interface Vehicle {
  id: string;
  type: 'bus' | 'train' | 'cng';
  route: string;
  location: { lat: number; lng: number };
  heading: number;
  speed: number;
  occupancy: number;
  nextStop: string;
  eta: number;
}

interface TransitCard {
  id: string;
  balance: number;
  lastRecharge: string;
  autoRecharge: {
    enabled: boolean;
    threshold: number;
    amount: number;
  };
}

interface Route {
  id: string;
  name: string;
  type: 'bus' | 'train' | 'cng';
  stops: Array<{
    name: string;
    location: { lat: number; lng: number };
  }>;
  fare: {
    base: number;
    perKm: number;
  };
}

// Mock data
const vehicles: Vehicle[] = [
  {
    id: 'bus-7b-1',
    type: 'bus',
    route: '7B',
    location: { lat: 23.8103, lng: 90.4125 },
    heading: 45,
    speed: 35,
    occupancy: 65,
    nextStop: 'Gulshan 1',
    eta: 5
  },
  {
    id: 'train-1a-1',
    type: 'train',
    route: '1A',
    location: { lat: 23.8234, lng: 90.4211 },
    heading: 90,
    speed: 60,
    occupancy: 45,
    nextStop: 'Airport Terminal 3',
    eta: 8
  }
];

const transitCards: Record<string, TransitCard> = {
  'default': {
    id: 'card-1',
    balance: 500,
    lastRecharge: '2025-04-12T15:30:00Z',
    autoRecharge: {
      enabled: true,
      threshold: 100,
      amount: 200
    }
  }
};

const routes: Route[] = [
  {
    id: 'route-7b',
    name: 'Route 7B',
    type: 'bus',
    stops: [
      { name: 'Uttara North', location: { lat: 23.8756, lng: 90.3996 } },
      { name: 'Gulshan 1', location: { lat: 23.7805, lng: 90.4165 } },
      { name: 'Motijheel', location: { lat: 23.7334, lng: 90.4173 } }
    ],
    fare: {
      base: 20,
      perKm: 2
    }
  }
];

// API functions
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  async getVehicles(): Promise<Vehicle[]> {
    await delay(800);
    return vehicles;
  },

  async getTransitCard(userId: string): Promise<TransitCard> {
    await delay(500);
    return transitCards[userId] || transitCards.default;
  },

  async getRoutes(): Promise<Route[]> {
    await delay(600);
    return routes;
  },

  async calculateFare(from: string, to: string): Promise<{ fare: number; distance: number }> {
    await delay(1000);
    // Mock calculation
    return {
      fare: 35,
      distance: 7.5
    };
  }
};
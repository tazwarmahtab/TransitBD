
import create from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  lastKnownLocation: { lat: number; lng: number } | null;
  recentRoutes: string[];
  offlineData: any;
  setLastKnownLocation: (location: { lat: number; lng: number }) => void;
  addRecentRoute: (route: string) => void;
  setOfflineData: (data: any) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lastKnownLocation: null,
      recentRoutes: [],
      offlineData: null,
      setLastKnownLocation: (location) => set({ lastKnownLocation: location }),
      addRecentRoute: (route) =>
        set((state) => ({
          recentRoutes: [route, ...state.recentRoutes].slice(0, 5),
        })),
      setOfflineData: (data) => set({ offlineData: data }),
    }),
    {
      name: 'transit-store',
    }
  )
);

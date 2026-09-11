/**
 * Utility functions for offline support
 */

import { toast } from "@/hooks/use-toast";
import { Route, TransitCard, Transaction } from "@shared/schema";

// Names of local storage keys for caching critical data
const STORAGE_KEYS = {
  transitCard: 'transit_card_cache',
  routes: 'routes_cache',
  transactions: 'transactions_cache',
  pendingTransactions: 'pending_transactions',
  savedLocations: 'saved_locations',
  lastSync: 'last_sync_timestamp'
};

/**
 * Check if the app is currently online
 */
export const isOnline = (): boolean => {
  return navigator.onLine;
};

/**
 * Get the last sync timestamp
 */
export const getLastSyncTime = (): Date | null => {
  const timestamp = localStorage.getItem(STORAGE_KEYS.lastSync);
  return timestamp ? new Date(parseInt(timestamp)) : null;
};

/**
 * Update the last sync timestamp to now
 */
export const updateLastSyncTime = (): void => {
  localStorage.setItem(STORAGE_KEYS.lastSync, Date.now().toString());
};

/**
 * Cache transit card data for offline use
 */
export const cacheTransitCard = (card: TransitCard): void => {
  localStorage.setItem(STORAGE_KEYS.transitCard, JSON.stringify(card));
  updateLastSyncTime();
};

/**
 * Get cached transit card data
 */
export const getCachedTransitCard = (): TransitCard | null => {
  const data = localStorage.getItem(STORAGE_KEYS.transitCard);
  return data ? JSON.parse(data) : null;
};

/**
 * Cache routes data for offline use
 */
export const cacheRoutes = (routes: Route[]): void => {
  localStorage.setItem(STORAGE_KEYS.routes, JSON.stringify(routes));
  updateLastSyncTime();
  
  // If service worker is available, cache each route individually
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    routes.forEach(route => {
      navigator.serviceWorker.controller.postMessage({
        type: 'CACHE_ROUTE',
        route
      });
    });
  }
};

/**
 * Get cached routes data
 */
export const getCachedRoutes = (): Route[] => {
  const data = localStorage.getItem(STORAGE_KEYS.routes);
  return data ? JSON.parse(data) : [];
};

/**
 * Cache transactions data for offline use
 */
export const cacheTransactions = (transactions: Transaction[]): void => {
  localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
  updateLastSyncTime();
};

/**
 * Get cached transactions data
 */
export const getCachedTransactions = (): Transaction[] => {
  const data = localStorage.getItem(STORAGE_KEYS.transactions);
  return data ? JSON.parse(data) : [];
};

/**
 * Store a transaction that was made while offline
 */
export const storePendingTransaction = (transaction: Partial<Transaction>): void => {
  const pendingTransactions = getPendingTransactions();
  pendingTransactions.push({
    ...transaction,
    offlineId: Date.now().toString(), // Temporary ID for the transaction
    createdAt: new Date()
  });
  
  localStorage.setItem(
    STORAGE_KEYS.pendingTransactions, 
    JSON.stringify(pendingTransactions)
  );
  
  toast({
    title: "Transaction saved offline",
    description: "It will be processed when you're back online",
    variant: "default",
  });
};

/**
 * Get all pending transactions that need to be synced
 */
export const getPendingTransactions = (): any[] => {
  const data = localStorage.getItem(STORAGE_KEYS.pendingTransactions);
  return data ? JSON.parse(data) : [];
};

/**
 * Clear pending transactions after they've been synced
 */
export const clearPendingTransactions = (): void => {
  localStorage.removeItem(STORAGE_KEYS.pendingTransactions);
};

/**
 * Save a location for offline use (like home, work, etc.)
 */
export const saveLocation = (name: string, lat: number, lng: number): void => {
  const locations = getSavedLocations();
  locations[name] = { lat, lng };
  localStorage.setItem(STORAGE_KEYS.savedLocations, JSON.stringify(locations));
  
  toast({
    title: "Location saved",
    description: `${name} is now available offline`,
    variant: "default",
  });
};

/**
 * Get all saved locations
 */
export const getSavedLocations = (): Record<string, { lat: number, lng: number }> => {
  const data = localStorage.getItem(STORAGE_KEYS.savedLocations);
  return data ? JSON.parse(data) : {};
};

/**
 * Listen for online/offline events and handle accordingly
 */
export const setupConnectivityListeners = (): void => {
  window.addEventListener('online', () => {
    document.body.classList.remove('offline');
    syncOfflineData();
    
    toast({
      title: "You're back online",
      description: "Syncing your data...",
      variant: "default",
    });
  });
  
  window.addEventListener('offline', () => {
    document.body.classList.add('offline');
    
    toast({
      title: "You're offline",
      description: "Some features may be limited",
      variant: "default",
    });
  });
  
  // Add offline indicator initially if offline
  if (!navigator.onLine) {
    document.body.classList.add('offline');
  }
};

/**
 * Synchronize offline data when connection is restored
 */
const syncOfflineData = async (): Promise<void> => {
  // Process any pending transactions
  const pendingTransactions = getPendingTransactions();
  
  if (pendingTransactions.length > 0) {
    try {
      // Try to send the pending transactions to the server
      const results = await Promise.all(
        pendingTransactions.map(async (transaction) => {
          try {
            const response = await fetch('/api/transactions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(transaction),
            });
            
            if (!response.ok) {
              throw new Error('Failed to sync transaction');
            }
            
            return { success: true, transaction };
          } catch (error) {
            console.error('Failed to sync transaction:', error);
            return { success: false, transaction };
          }
        })
      );
      
      // Check if all transactions were synced successfully
      const allSuccessful = results.every(result => result.success);
      
      if (allSuccessful) {
        clearPendingTransactions();
        toast({
          title: "Sync complete",
          description: `${results.length} transactions processed`,
          variant: "default",
        });
      } else {
        const successCount = results.filter(result => result.success).length;
        const failCount = results.length - successCount;
        
        toast({
          title: "Partial sync",
          description: `${successCount} transactions synced, ${failCount} failed`,
          variant: "default",
        });
        
        // Keep only the failed transactions
        const failedTransactions = results
          .filter(result => !result.success)
          .map(result => result.transaction);
        
        localStorage.setItem(
          STORAGE_KEYS.pendingTransactions, 
          JSON.stringify(failedTransactions)
        );
      }
    } catch (error) {
      console.error('Error syncing offline data:', error);
      toast({
        title: "Sync failed",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  }
  
  // Update cached data
  try {
    // Refresh transit card data
    const cardResponse = await fetch('/api/transit-card');
    if (cardResponse.ok) {
      const card = await cardResponse.json();
      cacheTransitCard(card);
    }
    
    // Refresh routes data
    const routesResponse = await fetch('/api/routes');
    if (routesResponse.ok) {
      const routes = await routesResponse.json();
      cacheRoutes(routes);
    }
    
    // Refresh transactions data
    const txResponse = await fetch('/api/transactions');
    if (txResponse.ok) {
      const transactions = await txResponse.json();
      cacheTransactions(transactions);
    }
    
    updateLastSyncTime();
  } catch (error) {
    console.error('Error refreshing cached data:', error);
  }
};
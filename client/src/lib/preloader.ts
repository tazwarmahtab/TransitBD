/**
 * Helper utilities for intelligent preloading of resources 
 * based on user interaction and idle time
 */

import { preloadRoutesComponents, preloadPaymentComponents, preloadProfileComponents } from '../components/lazy-components';

// Resource loading priorities
const CRITICAL = 1;
const HIGH = 2;
const MEDIUM = 3;
const LOW = 4;

// Resources to preload
const resources = [
  {
    id: 'common',
    priority: CRITICAL,
    loader: () => import('../components/ui/mobile-navigation')
  },
  {
    id: 'routes',
    priority: HIGH,
    loader: preloadRoutesComponents
  },
  {
    id: 'wallet',
    priority: MEDIUM,
    loader: preloadPaymentComponents
  },
  {
    id: 'profile',
    priority: MEDIUM, 
    loader: preloadProfileComponents
  }
];

// Track loaded resources
const loadedResources = new Set<string>();

/**
 * Preload critical resources immediately
 */
export function preloadCriticalResources() {
  resources
    .filter(r => r.priority === CRITICAL && !loadedResources.has(r.id))
    .forEach(resource => {
      console.log(`🔄 Preloading critical resource: ${resource.id}`);
      resource.loader()
        .then(() => {
          loadedResources.add(resource.id);
          console.log(`✅ Loaded critical resource: ${resource.id}`);
        })
        .catch(err => console.error(`❌ Failed to load ${resource.id}:`, err));
    });
}

/**
 * Preload high priority resources when network is idle
 */
export function preloadHighPriorityResources() {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      resources
        .filter(r => r.priority === HIGH && !loadedResources.has(r.id))
        .forEach(resource => {
          console.log(`🔄 Preloading high priority resource: ${resource.id}`);
          resource.loader()
            .then(() => {
              loadedResources.add(resource.id);
              console.log(`✅ Loaded high priority resource: ${resource.id}`);
            })
            .catch(err => console.error(`❌ Failed to load ${resource.id}:`, err));
        });
    });
  } else {
    // Fallback for browsers without requestIdleCallback
    setTimeout(() => {
      resources
        .filter(r => r.priority === HIGH && !loadedResources.has(r.id))
        .forEach(resource => {
          console.log(`🔄 Preloading high priority resource: ${resource.id}`);
          resource.loader()
            .then(() => {
              loadedResources.add(resource.id);
              console.log(`✅ Loaded high priority resource: ${resource.id}`);
            })
            .catch(err => console.error(`❌ Failed to load ${resource.id}:`, err));
        });
    }, 1000);
  }
}

/**
 * Preload medium and low priority resources during extended idle time
 */
export function preloadRemainingResources() {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(
      () => {
        resources
          .filter(r => (r.priority === MEDIUM || r.priority === LOW) && !loadedResources.has(r.id))
          .forEach(resource => {
            console.log(`🔄 Preloading resource: ${resource.id}`);
            resource.loader()
              .then(() => {
                loadedResources.add(resource.id);
                console.log(`✅ Loaded resource: ${resource.id}`);
              })
              .catch(err => console.error(`❌ Failed to load ${resource.id}:`, err));
          });
      },
      { timeout: 4000 } // Give it a generous timeout
    );
  } else {
    // Fallback for browsers without requestIdleCallback
    setTimeout(() => {
      resources
        .filter(r => (r.priority === MEDIUM || r.priority === LOW) && !loadedResources.has(r.id))
        .forEach(resource => {
          console.log(`🔄 Preloading resource: ${resource.id}`);
          resource.loader()
            .then(() => {
              loadedResources.add(resource.id);
              console.log(`✅ Loaded resource: ${resource.id}`);
            })
            .catch(err => console.error(`❌ Failed to load ${resource.id}:`, err));
        });
    }, 2000);
  }
}

// Typings for requestIdleCallback (not in all browsers' TypeScript definitions)
interface RequestIdleCallbackOptions {
  timeout: number;
}

interface Window {
  requestIdleCallback(
    callback: (deadline: RequestIdleCallbackDeadline) => void,
    opts?: RequestIdleCallbackOptions
  ): number;
  cancelIdleCallback(handle: number): void;
}

interface RequestIdleCallbackDeadline {
  didTimeout: boolean;
  timeRemaining: () => number;
}
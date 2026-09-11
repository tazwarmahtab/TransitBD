
/// <reference lib="webworker" />

// TypeScript interface for ServiceWorker global scope
declare const self: ServiceWorkerGlobalScope;

// Cache names
const CACHE_NAMES = {
  static: 'transitbd-static-v1',
  dynamic: 'transitbd-dynamic-v1',
  routes: 'transitbd-routes-v1',
  images: 'transitbd-images-v1'
};

// URLs to cache on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/images/transitbd-logo-bw.svg',
  '/images/transport-network.svg',
  '/icons/bus.svg',
  '/icons/train.svg',
  '/icons/cng.svg',
  '/logo.svg'
];

// URLs that should be cached but aren't critical for install success
const PRECACHE_ASSETS = [
  '/images/dhaka-bus.svg',
  '/images/dhaka-metro.svg',
  '/images/digital-payment.svg',
  '/ai-assistant.svg'
];

// Limit for dynamic cache
const DYNAMIC_CACHE_LIMIT = 50;

/**
 * Trim the dynamic cache to stay within limits
 */
async function limitCacheSize(cacheName: string, maxItems: number) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxItems) {
    // Delete the oldest items beyond limit
    await cache.delete(keys[0]);
    // Recursively call until within limits
    await limitCacheSize(cacheName, maxItems);
  }
}

/**
 * Check if a URL is a navigation request
 */
function isNavigationRequest(request: Request) {
  return request.mode === 'navigate';
}

/**
 * Check if a URL is an API request
 */
function isApiRequest(url: string) {
  return url.includes('/api/');
}

/**
 * Check if a URL is a Google Maps request
 */
function isMapRequest(url: string) {
  return url.includes('maps.googleapis.com') || url.includes('google-analytics');
}

/**
 * Check if request is for an image
 */
function isImageRequest(request: Request) {
  return request.destination === 'image' || 
         request.url.match(/\.(jpg|jpeg|png|gif|svg|webp)$/i) !== null;
}

/**
 * Log to console with timestamp
 */
function logWithTime(message: string) {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[Service Worker ${timestamp}] ${message}`);
}

/**
 * Service Worker Install Event
 * Cache static assets for offline use
 */
self.addEventListener('install', (event: ExtendableEvent) => {
  logWithTime('Installing Service Worker...');
  
  // Cache essential static assets
  const staticCachePromise = caches.open(CACHE_NAMES.static)
    .then(cache => {
      logWithTime('Caching static assets');
      return cache.addAll(STATIC_ASSETS);
    });
  
  // Skip waiting to activate immediately
  event.waitUntil(Promise.all([staticCachePromise, self.skipWaiting()]));
});

/**
 * Service Worker Activate Event
 * Clean up old caches
 */
self.addEventListener('activate', (event: ExtendableEvent) => {
  logWithTime('Service Worker activated');
  
  // Clean up old cache versions
  const cacheCleanup = caches.keys().then(keys => {
    return Promise.all(
      keys.map(key => {
        const isOurCache = Object.values(CACHE_NAMES).includes(key);
        if (!isOurCache) {
          logWithTime(`Deleting old cache: ${key}`);
          return caches.delete(key);
        }
        return Promise.resolve();
      })
    );
  });
  
  // Precache non-critical assets in background
  const precachePromise = caches.open(CACHE_NAMES.static)
    .then(cache => {
      logWithTime('Precaching additional assets');
      // We don't want the service worker to wait for these assets
      // but we'll cache them anyway
      cache.addAll(PRECACHE_ASSETS).catch(err => {
        logWithTime(`Precache error: ${err.message}`);
      });
    });
    
  // Don't wait for precache to complete
  event.waitUntil(Promise.all([cacheCleanup, self.clients.claim()]));
});

/**
 * Service Worker Fetch Event
 * Handle all network requests
 */
self.addEventListener('fetch', (event: FetchEvent) => {
  const url = new URL(event.request.url);
  
  // Skip cross-origin requests like Google Analytics
  if (url.origin !== location.origin && !isMapRequest(url.href)) {
    return;
  }
  
  // Handle API requests (Network first with fallback to cached data)
  if (isApiRequest(url.pathname)) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Clone the response before using it
          const clonedResponse = response.clone();
          
          // Only cache successful responses
          if (response.ok) {
            caches.open(CACHE_NAMES.dynamic)
              .then(cache => {
                cache.put(event.request, clonedResponse);
                limitCacheSize(CACHE_NAMES.dynamic, DYNAMIC_CACHE_LIMIT);
              });
          }
          
          return response;
        })
        .catch(async () => {
          // Try to get from cache first for API requests
          const cachedResponse = await caches.match(event.request);
          if (cachedResponse) {
            return cachedResponse;
          }
          
          // If API request fails and not in cache, return a JSON error
          // that the app can handle as an offline state
          return new Response(
            JSON.stringify({ 
              error: 'offline',
              message: 'You are currently offline. This data is not available.' 
            }),
            { 
              status: 503,
              headers: { 'Content-Type': 'application/json' } 
            }
          );
        })
    );
    return;
  }
  
  // Handle image requests (Cache first with network fallback)
  if (isImageRequest(event.request)) {
    event.respondWith(
      caches.match(event.request)
        .then(cachedResponse => {
          if (cachedResponse) {
            return cachedResponse;
          }
          
          return fetch(event.request)
            .then(response => {
              const clonedResponse = response.clone();
              caches.open(CACHE_NAMES.images)
                .then(cache => {
                  cache.put(event.request, clonedResponse);
                  limitCacheSize(CACHE_NAMES.images, 100);
                });
              return response;
            })
            .catch(() => {
              // If it's an image, return a placeholder or transparent image
              if (event.request.url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
                return caches.match('/images/placeholder.png');
              }
              // For SVGs, try to return a generic SVG
              if (event.request.url.includes('.svg')) {
                return caches.match('/logo.svg');
              }
              // Otherwise let the browser handle the error
              return new Response('Image not available offline', { status: 404 });
            });
        })
    );
    return;
  }

  // For HTML navigation requests (Stale-while-revalidate strategy)
  if (isNavigationRequest(event.request)) {
    event.respondWith(
      caches.match(event.request)
        .then(cachedResponse => {
          // Create a network request promise that we might not use
          const fetchPromise = fetch(event.request)
            .then(networkResponse => {
              // Update the cache with new version (if successful)
              if (networkResponse.ok) {
                const clone = networkResponse.clone();
                caches.open(CACHE_NAMES.static).then(cache => {
                  cache.put(event.request, clone);
                });
              }
              return networkResponse;
            })
            .catch(() => {
              // On network failure, return offline page for navigation
              return caches.match('/offline.html');
            });
            
          // Return the cached response immediately if we have it, otherwise wait for the network
          return cachedResponse || fetchPromise;
        })
    );
    return;
  }
  
  // Default strategy: Cache first, falling back to network
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          return cachedResponse;
        }
        
        return fetch(event.request)
          .then(response => {
            // Cache a clone of the response
            const responseClone = response.clone();
            caches.open(CACHE_NAMES.dynamic).then(cache => {
              cache.put(event.request, responseClone);
              limitCacheSize(CACHE_NAMES.dynamic, DYNAMIC_CACHE_LIMIT);
            });
            return response;
          })
          .catch(err => {
            logWithTime(`Fetch error: ${err.message}`);
            // For navigation, return the offline page
            if (event.request.mode === 'navigate') {
              return caches.match('/offline.html');
            }
            // Otherwise return a simple error
            return new Response('Error loading resource', { status: 404 });
          });
      })
  );
});

/**
 * Service Worker Message Event
 * Handle messages from the main app
 */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  // Cache a specific route data
  if (event.data && event.data.type === 'CACHE_ROUTE') {
    const { route } = event.data;
    if (route && route.id) {
      caches.open(CACHE_NAMES.routes).then(cache => {
        // We store the route data as a request/response pair
        const routeUrl = `/api/routes/${route.id}`;
        const response = new Response(JSON.stringify(route), {
          headers: {'Content-Type': 'application/json'}
        });
        cache.put(new Request(routeUrl), response);
        logWithTime(`Cached route data for ${route.id}`);
      });
    }
  }
  
  // Clear cached data
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    const cacheToDelete = event.data.cacheName;
    if (cacheToDelete && CACHE_NAMES[cacheToDelete as keyof typeof CACHE_NAMES]) {
      caches.delete(CACHE_NAMES[cacheToDelete as keyof typeof CACHE_NAMES])
        .then(() => {
          logWithTime(`Cache ${cacheToDelete} deleted`);
        });
    } else if (event.data.all) {
      // Clear all caches
      Object.values(CACHE_NAMES).forEach(cacheName => {
        caches.delete(cacheName).then(() => {
          logWithTime(`Cache ${cacheName} deleted`);
        });
      });
    }
  }
});

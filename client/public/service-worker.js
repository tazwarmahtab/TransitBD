// This file is needed to make sure the service worker is registered properly
// The actual service worker implementation is in src/service-worker.ts
// and will be compiled into this file during the build process

// Define cache names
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
  '/logo.svg'
];

// Limit for dynamic cache
const DYNAMIC_CACHE_LIMIT = 50;

// Installation event handler - cache core assets
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAMES.static)
      .then((cache) => {
        console.log('[Service Worker] Caching core assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activation event handler - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((keyList) => {
        return Promise.all(
          keyList.map((key) => {
            if (!Object.values(CACHE_NAMES).includes(key)) {
              console.log('[Service Worker] Removing old cache', key);
              return caches.delete(key);
            }
          })
        );
      })
      .then(() => self.clients.claim())
  );
});

// Fetch event handler
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests
  if (new URL(event.request.url).origin !== location.origin) {
    return;
  }
  
  // Offline first for API requests
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Clone the response for caching
          const resClone = response.clone();
          
          caches.open(CACHE_NAMES.dynamic)
            .then(cache => {
              cache.put(event.request, resClone);
            });
            
          return response;
        })
        .catch(() => {
          return caches.match(event.request)
            .then(cachedResponse => {
              if (cachedResponse) {
                return cachedResponse;
              }
              
              // If API request fails and not in cache, return JSON error
              return new Response(JSON.stringify({
                error: 'offline',
                message: 'You are currently offline. This data is not available.'
              }), {
                headers: { 'Content-Type': 'application/json' },
                status: 503
              });
            });
        })
    );
    return;
  }
  
  // For HTML requests, use stale-while-revalidate
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match(event.request)
        .then(cachedResponse => {
          const fetchPromise = fetch(event.request)
            .then(networkResponse => {
              // Update cache with new version
              caches.open(CACHE_NAMES.static)
                .then(cache => {
                  cache.put(event.request, networkResponse.clone());
                });
                
              return networkResponse;
            })
            .catch(() => {
              // On network failure, return offline page
              return caches.match('/offline.html');
            });
            
          // Return cached response immediately if available, otherwise wait for network
          return cachedResponse || fetchPromise;
        })
    );
    return;
  }
  
  // Default: cache-first strategy
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        if (cachedResponse) {
          return cachedResponse;
        }
        
        return fetch(event.request)
          .then(response => {
            // Don't cache if not a success response
            if (!response || response.status !== 200) {
              return response;
            }
            
            // Clone and cache the response
            const responseToCache = response.clone();
            caches.open(CACHE_NAMES.dynamic)
              .then(cache => {
                cache.put(event.request, responseToCache);
                
                // Limit cache size
                limitCacheSize(CACHE_NAMES.dynamic, DYNAMIC_CACHE_LIMIT);
              });
              
            return response;
          })
          .catch(() => {
            // For image requests, return placeholder
            if (event.request.url.match(/\.(jpg|jpeg|png|gif|svg|webp)$/i)) {
              return caches.match('/logo.svg');
            }
            
            // Otherwise return basic error
            return new Response('Resource not available offline', { status: 404 });
          });
      })
  );
});

// Helper function to limit cache size
async function limitCacheSize(cacheName, maxItems) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxItems) {
    await cache.delete(keys[0]);
    await limitCacheSize(cacheName, maxItems);
  }
}

// Message handler for communication with main app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
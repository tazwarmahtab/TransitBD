import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./lib/i18n"; // Import i18n configuration

// Register service worker for offline capabilities
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('Service Worker registered with scope:', registration.scope);
        
        // Check for updates on page load
        registration.update();
        
        // Handle service worker updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                // New service worker available, notify user to refresh
                if (confirm('New version available! Refresh to update?')) {
                  window.location.reload();
                }
              }
            });
          }
        });
      })
      .catch(error => {
        console.error('Service Worker registration failed:', error);
      });
  });
  
  // Add communication channel between the page and service worker
  let swCacheChannel: BroadcastChannel;
  try {
    swCacheChannel = new BroadcastChannel('sw-cache-channel');
    swCacheChannel.addEventListener('message', event => {
      if (event.data.type === 'CACHE_UPDATED') {
        console.log('Cache updated:', event.data.url);
      }
      
      if (event.data.type === 'OFFLINE_READY') {
        console.log('App is ready for offline use');
      }
    });
  } catch (e) {
    console.log('BroadcastChannel not supported');
  }
  
  // Check if we're getting a network response or a cached response
  window.addEventListener('online', () => {
    document.body.classList.remove('offline');
    console.log('Now online');
  });
  
  window.addEventListener('offline', () => {
    document.body.classList.add('offline');
    console.log('Now offline');
  });
}

createRoot(document.getElementById("root")!).render(<App />);

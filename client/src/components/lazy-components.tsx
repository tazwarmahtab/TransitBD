// This file contains dynamically imported (but not lazy-loaded) components 
// We'll use these for preloading or advanced optimization techniques

// Using dynamic import() for code splitting without React.lazy
// This allows us to preload components or load them conditionally

// Feature groups for easy importing by features
export const preloadPaymentComponents = () => {
  return Promise.all([
    import('./ui/payment-form'),
    import('./ui/wallet-card')
  ]);
};

const preloadComponent = (importFn: () => Promise<any>) => {
  const preloadPromise = importFn();
  return () => preloadPromise;
};

export const preloadRoutesComponents = preloadComponent(() => 
  import('../pages/routes-page')
);

export const preloadProfileComponents = preloadComponent(() => 
  import('../pages/profile-page')
);

export const preloadWalletComponents = preloadComponent(() =>
  import('../pages/wallet-page')
);

// Preload critical components
if (typeof window !== 'undefined') {
  preloadRoutesComponents();
}

// This provides a way to dynamically load certain components
// ahead of time when we anticipate they'll be needed
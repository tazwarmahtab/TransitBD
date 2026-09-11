export const APP_CONFIG = {
  api: {
    baseUrl: '/api',
    timeout: 10000,
    retryAttempts: 3,
  },
  
  auth: {
    tokenStorageKey: 'auth_token',
    refreshTokenStorageKey: 'refresh_token',
    tokenExpiryKey: 'token_expiry',
    sessionTimeout: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
  
  maps: {
    defaultCenter: { lat: 23.8103, lng: 90.4125 }, // Dhaka
    defaultZoom: 12,
    libraries: ['places', 'geometry', 'drawing'] as const,
  },
  
  payments: {
    minRechargeAmount: 100,
    maxRechargeAmount: 10000,
    defaultCurrency: 'BDT',
    supportedMethods: ['card', 'bkash', 'nagad'] as const,
  },
  
  i18n: {
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'bn'] as const,
    fallbackLanguage: 'en',
  },
  
  ui: {
    toastDuration: 5000,
    animationDuration: 200,
    debounceDelay: 300,
    modalTransitionDuration: 150,
  },
  
  validation: {
    username: {
      minLength: 3,
      maxLength: 20,
      pattern: /^[a-zA-Z0-9_-]+$/,
    },
    password: {
      minLength: 8,
      maxLength: 100,
      requireNumbers: true,
      requireSymbols: true,
    },
  },
} as const;

// Derived types from constants
export type SupportedLanguage = typeof APP_CONFIG.i18n.supportedLanguages[number];
export type PaymentMethod = typeof APP_CONFIG.payments.supportedMethods[number];

// Error codes
export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTH_ERROR: 'AUTH_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  PAYMENT_ERROR: 'PAYMENT_ERROR',
} as const;

// Route paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  WALLET: '/wallet',
  TRANSIT: '/transit',
  ROUTES: '/routes',
  SETTINGS: '/settings',
} as const;

// Theme configuration
export const THEME_CONFIG = {
  colorSchemes: ['light', 'dark', 'system'] as const,
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
} as const;
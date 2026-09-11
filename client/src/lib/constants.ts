export const API_BASE_URL = '/api';
export const SOCKET_URL = window.location.origin;
export const MAP_LIBRARIES = ['places', 'geometry', 'drawing'] as const;
export const MAP_CONFIG = {
  libraries: MAP_LIBRARIES
} as const;
export const SUPPORTED_LANGUAGES = ['en', 'bn'];
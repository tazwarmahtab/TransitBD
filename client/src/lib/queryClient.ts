
import { QueryClient, QueryFunction } from "@tanstack/react-query";

// Helper to handle token refresh
async function refreshTokenIfNeeded() {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) return false;
  
  try {
    const response = await fetch('/api/refresh-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });
    
    if (!response.ok) {
      // Clear tokens if refresh fails
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      return false;
    }
    
    const data = await response.json();
    localStorage.setItem('access_token', data.accessToken);
    localStorage.setItem('refresh_token', data.refreshToken);
    return true;
  } catch (error) {
    console.error('Error refreshing token:', error);
    return false;
  }
}

async function throwIfResNotOk(res: Response) {
  // If unauthorized, try to refresh token
  if (res.status === 401) {
    const refreshed = await refreshTokenIfNeeded();
    if (refreshed) {
      // Token refreshed, return special response to retry the request
      return { shouldRetry: true };
    }
  }
  
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
  options?: {
    timeout?: number;
    formData?: boolean;
    token?: string | null;
    retryCount?: number;
  }
): Promise<Response> {
  const timeout = options?.timeout || 10000;
  const isFormData = options?.formData || false;
  const retryCount = options?.retryCount || 0;
  const authToken = options?.token || localStorage.getItem('access_token');
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const headers: Record<string, string> = {
      "Cache-Control": "no-cache",
    };
    
    // Add authorization header if token exists
    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }
    
    // Don't set Content-Type for FormData as browser will set it with boundary
    if (data && !isFormData) {
      headers["Content-Type"] = "application/json";
    }
    
    const res = await fetch(url, {
      method,
      headers,
      // If it's FormData, send as is, otherwise stringify JSON
      body: data 
        ? isFormData 
          ? data as FormData
          : JSON.stringify(data) 
        : undefined,
      credentials: "include",
      signal: controller.signal
    });

    // Check if we need to handle token refresh
    const checkResult = await throwIfResNotOk(res);
    
    // If we get a shouldRetry flag and we haven't exceeded retry attempts
    if (checkResult && 'shouldRetry' in checkResult && checkResult.shouldRetry && retryCount < 1) {
      // Retry the request with refreshed token
      return apiRequest(method, url, data, {
        ...options,
        retryCount: retryCount + 1,
        token: localStorage.getItem('access_token')
      });
    }
    
    return res;
  } finally {
    clearTimeout(timeoutId);
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
  retryCount?: number;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior, retryCount = 0 }) =>
  async ({ queryKey }) => {
    const authToken = localStorage.getItem('access_token');
    const headers: Record<string, string> = {};
    
    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }
    
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
      headers
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      // Try token refresh first before returning null
      if (retryCount < 1) {
        const refreshed = await refreshTokenIfNeeded();
        if (refreshed) {
          // Create a dummy AbortSignal since we're manually retrying
          const controller = new AbortController();
          // Retry query with new token
          return getQueryFn({ 
            on401: unauthorizedBehavior, 
            retryCount: retryCount + 1 
          })({ 
            queryKey,
            signal: controller.signal,
            meta: undefined 
          });
        }
      }
      return null;
    }

    // Check for token refresh
    const checkResult = await throwIfResNotOk(res);
    
    // If we get a shouldRetry flag and haven't exceeded retry attempts
    if (checkResult && 'shouldRetry' in checkResult && checkResult.shouldRetry && retryCount < 1) {
      // Create a dummy AbortSignal since we're manually retrying
      const controller = new AbortController();
      // Retry the query with refreshed token
      return getQueryFn({ 
        on401: unauthorizedBehavior, 
        retryCount: retryCount + 1 
      })({ 
        queryKey,
        signal: controller.signal,
        meta: undefined 
      });
    }
    
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});

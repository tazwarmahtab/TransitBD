import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { insertUserSchema, User, InsertUser, resetPasswordRequestSchema, resetPasswordSchema, changePasswordSchema } from "@shared/schema";
import { apiRequest, getQueryFn, queryClient } from "../lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<LoginResponse, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<User, Error, InsertUser>;
  forgotPasswordMutation: UseMutationResult<ForgotPasswordResponse, Error, ForgotPasswordData>;
  resetPasswordMutation: UseMutationResult<ResetPasswordResponse, Error, ResetPasswordData>;
  changePasswordMutation: UseMutationResult<ChangePasswordResponse, Error, ChangePasswordData>;
  refreshTokenMutation: UseMutationResult<RefreshTokenResponse, Error, RefreshTokenData>;
  accessToken: string | null;
};

// Types for API responses and requests
type LoginData = {
  username: string;
  password: string;
};

type LoginResponse = {
  user: User;
  accessToken: string;
  refreshToken: string;
  message: string;
};

type ForgotPasswordData = {
  email: string;
};

type ForgotPasswordResponse = {
  message: string;
  resetToken?: string; // Only in development
};

type ResetPasswordData = {
  token: string;
  password: string;
};

type ResetPasswordResponse = {
  message: string;
  user: User;
  accessToken: string;
  refreshToken: string;
};

type RefreshTokenData = {
  refreshToken: string;
};

type RefreshTokenResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    username: string;
    email: string;
  };
};

type ChangePasswordData = {
  currentPassword: string;
  newPassword: string;
};

type ChangePasswordResponse = {
  message: string;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  
  // Get access token from localStorage
  const getAccessToken = (): string | null => {
    return localStorage.getItem('access_token');
  };

  // Set access token in localStorage
  const setAccessToken = (token: string | null): void => {
    if (token) {
      localStorage.setItem('access_token', token);
    } else {
      localStorage.removeItem('access_token');
    }
  };
  
  // Get refresh token from localStorage
  const getRefreshToken = (): string | null => {
    return localStorage.getItem('refresh_token');
  };

  // Set refresh token in localStorage
  const setRefreshToken = (token: string | null): void => {
    if (token) {
      localStorage.setItem('refresh_token', token);
    } else {
      localStorage.removeItem('refresh_token');
    }
  };
  
  // Clear all auth tokens
  const clearTokens = (): void => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  };

  const {
    data: user,
    error,
    isLoading,
  } = useQuery<User | null, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  const loginMutation = useMutation<LoginResponse, Error, LoginData>({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", "/api/login", credentials);
      return await res.json();
    },
    onSuccess: (data: LoginResponse) => {
      queryClient.setQueryData(["/api/user"], data.user);
      setAccessToken(data.accessToken);
      setRefreshToken(data.refreshToken);
      toast({
        title: "Login successful",
        description: "Welcome back!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const refreshTokenMutation = useMutation<RefreshTokenResponse, Error, RefreshTokenData>({
    mutationFn: async (data: RefreshTokenData) => {
      const res = await apiRequest("POST", "/api/refresh-token", data);
      return await res.json();
    },
    onSuccess: (data: RefreshTokenResponse) => {
      // Update user info if available
      if (data.user) {
        queryClient.setQueryData(["/api/user"], data.user);
      }
      
      // Update tokens
      setAccessToken(data.accessToken);
      setRefreshToken(data.refreshToken);
    },
    onError: (error: Error) => {
      // On refresh token error, clear tokens and require re-login
      clearTokens();
      queryClient.setQueryData(["/api/user"], null);
      
      toast({
        title: "Session expired",
        description: "Please log in again.",
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation<User, Error, InsertUser>({
    mutationFn: async (credentials: InsertUser) => {
      const res = await apiRequest("POST", "/api/register", credentials);
      return await res.json();
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(["/api/user"], user);
      toast({
        title: "Registration successful",
        description: "Your account has been created.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const logoutMutation = useMutation<void, Error, void>({
    mutationFn: async () => {
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      clearTokens();
      toast({
        title: "Logout successful",
        description: "You have been logged out.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const forgotPasswordMutation = useMutation<ForgotPasswordResponse, Error, ForgotPasswordData>({
    mutationFn: async (data: ForgotPasswordData) => {
      const res = await apiRequest("POST", "/api/forgot-password", data);
      return await res.json();
    },
    onSuccess: (data: ForgotPasswordResponse) => {
      toast({
        title: "Password reset email sent",
        description: data.message,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Password reset request failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetPasswordMutation = useMutation<ResetPasswordResponse, Error, ResetPasswordData>({
    mutationFn: async (data: ResetPasswordData) => {
      const res = await apiRequest("POST", "/api/reset-password", data);
      return await res.json();
    },
    onSuccess: (data: ResetPasswordResponse) => {
      queryClient.setQueryData(["/api/user"], data.user);
      
      // Store tokens in localStorage
      setAccessToken(data.accessToken);
      setRefreshToken(data.refreshToken);
      
      toast({
        title: "Password reset successful",
        description: data.message,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Password reset failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const changePasswordMutation = useMutation<ChangePasswordResponse, Error, ChangePasswordData>({
    mutationFn: async (data: ChangePasswordData) => {
      const res = await apiRequest("POST", "/api/change-password", data);
      return await res.json();
    },
    onSuccess: (data: ChangePasswordResponse) => {
      toast({
        title: "Password changed",
        description: data.message,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Password change failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user: user ?? null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
        registerMutation,
        forgotPasswordMutation,
        resetPasswordMutation,
        changePasswordMutation,
        refreshTokenMutation,
        accessToken: getAccessToken(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
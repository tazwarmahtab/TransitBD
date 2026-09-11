import { type ReactNode } from 'react';

// Common UI component props
export interface BaseProps {
  className?: string;
  children?: ReactNode;
}

// Form-related props
export interface InputProps extends BaseProps {
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

// Payment-related props
export interface PaymentMethodProps {
  id: string;
  type: 'card' | 'bkash' | 'nagad';
  last4: string;
  isDefault: boolean;
  metadata?: Record<string, any>;
}

// Transit-related props
export interface TransitCardProps {
  id: number;
  balance: number;
  cardNumber: string;
  isActive: boolean;
  lastUsed?: Date;
}

export interface RouteProps {
  id: number;
  name: string;
  startLocation: string;
  endLocation: string;
  fare: number;
  estimatedTime: number;
  transportType: 'BUS' | 'TRAIN' | 'CNG';
}

// Authentication-related props
export interface AuthProps {
  isLoggedIn: boolean;
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}
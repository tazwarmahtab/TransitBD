
export interface PaymentIntent {
  id: string;
  amount: number;
  status: string;
  currency: string;
  created: number;
}

export interface TransactionHistory {
  id: number;
  userId: number;
  amount: number;
  type: 'top-up' | 'payment' | 'refund';
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
}

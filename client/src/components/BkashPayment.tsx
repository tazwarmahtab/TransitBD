import { useState } from 'react';
import axios from 'axios';

interface BkashPaymentProps {
  amount: number;
  transitCardId: number;
  phoneNumber: string;
  onSuccess?: (data: any) => void;
  onFailure?: (error: any) => void;
}

const BkashPayment = ({ amount, transitCardId, phoneNumber, onSuccess, onFailure }: BkashPaymentProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initiatePayment = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post('/api/payments/bkash/create', {
        amount,
        transitCardId,
        phoneNumber
      });
      
      if (response.data.paymentId) {
        // Store payment ID in session for verification after redirect
        sessionStorage.setItem('bkashPaymentID', response.data.paymentId);
        sessionStorage.setItem('bkashTransactionID', response.data.transactionId);
        
        // Redirect to bKash payment page
        window.location.href = response.data.paymentURL;
      } else {
        setError('Failed to initiate payment');
        onFailure?.('Failed to create payment');
      }
    } catch (error: any) {
      console.error('Payment initiation error:', error);
      setError(error.message || 'Payment initiation failed');
      onFailure?.(error.message || 'Payment initiation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 rounded-lg border border-gray-200 bg-white">
      <h3 className="text-lg font-semibold">Pay with bKash</h3>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-gray-600">Amount: {amount} BDT</p>
        <p className="text-sm text-gray-600">Phone: {phoneNumber}</p>
      </div>
      
      {error && (
        <div className="p-2 text-sm text-red-600 bg-red-50 rounded">
          {error}
        </div>
      )}
      
      <button 
        onClick={initiatePayment} 
        disabled={loading}
        className={`flex items-center justify-center px-4 py-2 rounded font-medium text-white
          ${loading 
            ? 'bg-pink-300 cursor-not-allowed' 
            : 'bg-pink-500 hover:bg-pink-600'
          }`}
      >
        {loading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </>
        ) : 'Pay with bKash'}
      </button>
      
      <div className="text-xs text-gray-500 text-center">
        You'll be redirected to bKash to complete your payment
      </div>
    </div>
  );
};

export default BkashPayment;
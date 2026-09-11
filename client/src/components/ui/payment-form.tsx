import { useState, useEffect } from "react";
import { CardElement, useStripe, useElements, Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/i18n";

// Make sure to call loadStripe outside of a component's render
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface PaymentFormProps {
  amount: number;
  transitCardId: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const CardForm = ({ amount, transitCardId, onSuccess, onCancel }: PaymentFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Get client secret when component mounts
  useEffect(() => {
    const getClientSecret = async () => {
      try {
        setIsLoading(true);
        const response = await apiRequest(
          "POST", 
          "/api/payment/create-payment-intent", 
          { amount, transitCardId }
        );
        
        const data = await response.json();
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
          setPaymentError(null);
        } else {
          setPaymentError(data.error || t("payment.error.createIntent"));
        }
      } catch (err) {
        console.error("Error getting payment intent:", err);
        setPaymentError(t("payment.error.createIntent"));
      } finally {
        setIsLoading(false);
      }
    };

    if (amount > 0 && transitCardId) {
      getClientSecret();
    }
  }, [amount, transitCardId, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !clientSecret) {
      return;
    }

    setIsLoading(true);

    try {
      const cardElement = elements.getElement(CardElement);
      
      if (!cardElement) {
        throw new Error(t("payment.error.cardElementNotFound"));
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (error) {
        setPaymentError(error.message || t("payment.error.confirmPayment"));
        toast({
          variant: "destructive",
          title: t("payment.error.paymentFailed"),
          description: error.message,
        });
      } else if (paymentIntent.status === "succeeded") {
        toast({
          title: t("payment.success.title"),
          description: t("payment.success.description"),
        });
        
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (err: any) {
      console.error("Payment error:", err);
      setPaymentError(err.message || t("payment.error.unknown"));
      toast({
        variant: "destructive",
        title: t("payment.error.paymentFailed"),
        description: err.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !clientSecret) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">{t("payment.loading")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-md border border-input bg-background p-4">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: "16px",
                color: "#424770",
                "::placeholder": {
                  color: "#aab7c4",
                },
              },
              invalid: {
                color: "#9e2146",
              },
            },
          }}
        />
      </div>

      {paymentError && (
        <div className="text-sm text-destructive">
          {paymentError}
        </div>
      )}

      <div className="flex space-x-4">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={onCancel}
          className="flex-1"
        >
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={!stripe || isLoading} className="flex-1">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t("payment.processing")}
            </>
          ) : (
            t("payment.pay", { amount: amount.toFixed(2) })
          )}
        </Button>
      </div>
    </form>
  );
};

export function PaymentForm(props: PaymentFormProps) {
  return (
    <Elements stripe={stripePromise}>
      <CardForm {...props} />
    </Elements>
  );
}
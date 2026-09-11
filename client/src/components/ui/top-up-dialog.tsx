import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogFooter } from "./dialog";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Loader2, CreditCard, Wallet, Smartphone } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

// Load Stripe outside of component to avoid recreating it on each render
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY as string);

interface TopUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transitCardId?: number;
}

export function TopUpDialog({ open, onOpenChange, transitCardId }: TopUpDialogProps) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState<number>(100);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "bkash" | "nagad">("stripe");
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const { toast } = useToast();

  // Create a Payment Intent when the dialog opens or amount changes
  const createPaymentIntentMutation = useMutation({
    mutationFn: async (amount: number) => {
      if (!transitCardId) throw new Error("No transit card found");
      const res = await apiRequest("POST", "/api/payment/create-intent", {
        amount,
        transitCardId,
        paymentMethod
      });
      return await res.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
    },
    onError: (error: Error) => {
      toast({
        title: t("payment.intent_creation_failed"),
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleProceed = () => {
    if (amount < 50) {
      toast({
        title: t("payment.invalid_amount"),
        description: t("payment.min_amount_50"),
        variant: "destructive",
      });
      return;
    }
    
    createPaymentIntentMutation.mutate(amount);
  };

  const handleCancel = () => {
    setClientSecret(null);
    setAmount(100);
    onOpenChange(false);
  };

  const handlePaymentSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/transit-card"] });
    queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
    toast({
      title: t("payment.success"),
      description: t("payment.card_topped_up"),
    });
    handleCancel();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t("payment.top_up_card")}</DialogTitle>
          <DialogDescription>
            {t("payment.add_funds_to_card")}
          </DialogDescription>
        </DialogHeader>

        {clientSecret ? (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm onSuccess={handlePaymentSuccess} onCancel={handleCancel} />
          </Elements>
        ) : (
          <>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="amount">{t("payment.amount")}</Label>
                <Input
                  id="amount"
                  type="number"
                  min={50}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder="Enter amount in BDT"
                />
                <p className="text-sm text-muted-foreground">
                  {t("payment.min_amount_note")}
                </p>
              </div>

              <div className="grid gap-2 mt-2">
                <Label>{t("payment.payment_method")}</Label>
                <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as any)}>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex items-center space-x-2 rounded-md border p-3 hover:bg-accent transition-colors">
                      <RadioGroupItem value="bkash" id="payment-bkash" />
                      <Label htmlFor="payment-bkash" className="flex items-center gap-2 cursor-pointer">
                        <img src="/icons/bkash.svg" alt="bKash" className="h-5 w-5" />
                        bKash
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 rounded-md border p-3 hover:bg-accent transition-colors">
                      <RadioGroupItem value="nagad" id="payment-nagad" />
                      <Label htmlFor="payment-nagad" className="flex items-center gap-2 cursor-pointer">
                        <img src="/icons/nagad.svg" alt="Nagad" className="h-5 w-5" />
                        Nagad
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 rounded-md border p-3 hover:bg-accent transition-colors">
                      <RadioGroupItem value="rocket" id="payment-rocket" />
                      <Label htmlFor="payment-rocket" className="flex items-center gap-2 cursor-pointer">
                        <img src="/icons/rocket.svg" alt="Rocket" className="h-5 w-5" />
                        Rocket
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 rounded-md border p-3 hover:bg-accent transition-colors">
                      <RadioGroupItem value="stripe" id="payment-stripe" />
                      <Label htmlFor="payment-stripe" className="flex items-center gap-2 cursor-pointer">
                        <CreditCard className="h-4 w-4" />
                        {t("common.card_payment")}
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleCancel}>
                {t("common.cancel")}
              </Button>
              <Button 
                onClick={handleProceed} 
                disabled={createPaymentIntentMutation.isPending}
              >
                {createPaymentIntentMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("payment.proceed")}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

interface CheckoutFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

function CheckoutForm({ onSuccess, onCancel }: CheckoutFormProps) {
  const { t } = useTranslation();
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/payment-success",
      },
      redirect: "if_required",
    });

    setIsProcessing(false);

    if (error) {
      setErrorMessage(error.message || "An unknown error occurred");
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <PaymentElement />
      </div>
      
      {errorMessage && (
        <div className="text-destructive text-sm mb-4">
          {errorMessage}
        </div>
      )}
      
      <DialogFooter className="flex justify-between sm:justify-between gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button 
          type="submit" 
          disabled={isProcessing || !stripe || !elements}
        >
          {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t("payment.pay_now")}
        </Button>
      </DialogFooter>
    </form>
  );
}
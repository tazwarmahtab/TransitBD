import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Loader2, CreditCard, ArrowLeft, Phone, HelpCircle } from "lucide-react";
import { TransitCard } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/i18n";
import { PaymentForm } from "@/components/ui/payment-form";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
// Using Lucide-React for bKash icon since react-icons might not have it
import { apiRequest } from "@/lib/queryClient";

export default function TopupPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [amount, setAmount] = useState<number>(0);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "bkash">("stripe");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [bkashStep, setBkashStep] = useState<"init" | "processing" | "complete">("init");
  const [bkashPaymentURL, setBkashPaymentURL] = useState<string>("");
  const [bkashPaymentId, setBkashPaymentId] = useState<string>("");

  const formSchema = z.object({
    amount: z.number().min(10).max(10000),
    paymentMethod: z.enum(["BKASH", "NAGAD", "CARD"]),
    phoneNumber: z.string().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 100,
      paymentMethod: "BKASH"
    }
  });


  const { 
    data: transitCard,
    isLoading,
    error,
    refetch
  } = useQuery<TransitCard>({
    queryKey: ["/api/transit-card"],
    enabled: !!user,
  });

  // bKash payment mutation
  const bkashMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/payment/bkash/create", {
        amount,
        transitCardId: transitCard?.id,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create bKash payment");
      }

      return res.json();
    },
    onSuccess: (data) => {
      setBkashPaymentId(data.paymentID);
      setBkashPaymentURL(data.bkashURL);
      setBkashStep("processing");

      // If we have a bKash URL, open it in a new window
      // Handle bKash payment
setBkashStep("processing");
const pollStatus = setInterval(async () => {
  const statusRes = await apiRequest("GET", `/api/payment/bkash/status/${data.paymentId}`);
  if (statusRes.ok) {
    const statusData = await statusRes.json();
    if (statusData.status === "COMPLETED") {
      setBkashStep("complete");
      refetch();
      clearInterval(pollStatus);
      toast({
        title: t("payment.success"),
        description: t("payment.completed"),
      });
    } else if (statusData.status === "FAILED") {
      setBkashStep("init");
      clearInterval(pollStatus);
      toast({
        variant: "destructive",
        title: t("payment.failed"),
        description: t("payment.try_again"),
      });
    }
  }
}, 3000);

if (data.bkashURL) {
        window.open(data.bkashURL, "_blank");
      }
    },
    onError: (error: Error) => {
      toast({
        title: t("payment.error.bkash"),
        description: error.message,
        variant: "destructive",
      });
      setBkashStep("init");
    },
  });

  // bKash payment status check mutation
  const bkashStatusMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("GET", `/api/payment/bkash/status/${bkashPaymentId}`);

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to check bKash payment status");
      }

      return res.json();
    },
    onSuccess: (data) => {
      if (data.transactionStatus === "Completed") {
        toast({
          title: t("payment.success.title"),
          description: t("payment.success.bkash"),
        });
        setBkashStep("complete");
        refetch();
      }
    },
    onError: (error: Error) => {
      toast({
        title: t("payment.error.statusCheck"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setAmount(isNaN(value) ? 0 : value);
  };

  const handleProceedToPayment = () => {
    if (amount <= 0) {
      toast({
        title: t("topup.error.invalidAmount.title"),
        description: t("topup.error.invalidAmount.description"),
        variant: "destructive",
      });
      return;
    }

    setShowPaymentForm(true);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentForm(false);
    setAmount(0);
    refetch();
  };

  const handlePaymentCancel = () => {
    setShowPaymentForm(false);
  };

  const handleTopUp = async (values: z.infer<typeof formSchema>) => {
    try {
      const response = await apiRequest("POST", "/api/transactions", {
        transitCardId: transitCard?.id,
        amount: values.amount,
        type: "TOPUP",
        paymentMethod: values.paymentMethod,
        phoneNumber: values.phoneNumber,
        status: "PENDING"
      });

      if (response.paymentURL) {
        window.location.href = response.paymentURL;
      }
    } catch (error) {
      console.error("Error during top-up:", error);
      toast({
        title: "Top-up Failed",
        description: "An error occurred during the top-up process.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !transitCard) {
    return (
      <div className="container max-w-md mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle>{t("topup.error.cardNotFound.title")}</CardTitle>
            <CardDescription>
              {t("topup.error.cardNotFound.description")}
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full">
              <Link to="/transit-card">
                {t("topup.getCard")}
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <motion.div 
      className="container max-w-md mx-auto py-8 px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="mb-6">
        <CardHeader className="pb-4">
          <div className="flex items-center mb-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="mr-2" 
              onClick={() => navigate("/transit-card")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <CardTitle>{t("topup.title")}</CardTitle>
          </div>
          <CardDescription>
            {t("topup.description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg bg-muted/50 p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">{t("transitCard.cardNumber")}</span>
              <span className="text-sm text-muted-foreground">
                {transitCard.cardNumber}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t("transitCard.currentBalance")}</span>
              <span className="text-sm font-bold">
                ৳{parseFloat(transitCard.balance.toString()).toFixed(2)}
              </span>
            </div>
          </div>

          {!showPaymentForm ? (
            <div className="space-y-4">
              <form onSubmit={form.handleSubmit(handleTopUp)}>
                <div className="space-y-2">
                  <Label htmlFor="amount">{t("topup.amountLabel")}</Label>
                  <Input
                    type="number"
                    id="amount"
                    {...form.register("amount")}
                    min="10"
                    max="10000"
                    placeholder="0.00"
                  />
                  {form.formState.errors.amount && (
                    <p className="text-red-500 text-xs">
                      {form.formState.errors.amount.message}
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  {t("topup.proceedToPayment")}
                </Button>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center text-sm font-medium mb-2">
                {t("payment.amountToPay")}: ৳{amount.toFixed(2)}
              </div>

              <Tabs 
                defaultValue="stripe" 
                onValueChange={(value) => setPaymentMethod(value as "stripe" | "bkash")} 
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="stripe" className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    <span>Stripe</span>
                  </TabsTrigger>
                  <TabsTrigger value="bkash" className="flex items-center gap-2 text-[#E2136E]">
                    <Phone className="h-4 w-4" />
                    <span>bKash</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="stripe" className="pt-4">
                  <PaymentForm 
                    amount={amount} 
                    transitCardId={transitCard.id}
                    onSuccess={handlePaymentSuccess}
                    onCancel={handlePaymentCancel}
                  />
                </TabsContent>

                <TabsContent value="bkash" className="pt-4 space-y-4">
                  {bkashStep === "init" && (
                    <div className="space-y-4">
                      <div className="p-4 bg-[#f8f3f6] rounded-lg border border-[#E2136E]/20">
                        <div className="flex items-center gap-2 text-[#E2136E] font-medium mb-2">
                          <Phone className="h-4 w-4" />
                          <span>bKash Mobile Banking</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          Pay easily with your bKash account. You'll be redirected to bKash to complete your payment.
                        </p>
                        <div className="space-y-3">
                          <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                              id="phone"
                              placeholder="01XXXXXXXXX"
                              value={phoneNumber}
                              onChange={(e) => setPhoneNumber(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-4">
                        <Button
                          type="button" 
                          variant="outline"
                          className="flex-1"
                          onClick={handlePaymentCancel}
                        >
                          {t("common.cancel")}
                        </Button>
                        <Button 
                          type="button"
                          className="flex-1 bg-[#E2136E] hover:bg-[#b81059]"
                          disabled={bkashMutation.isPending || !phoneNumber || phoneNumber.length < 10}
                          onClick={() => bkashMutation.mutate()}
                        >
                          {bkashMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>Pay with bKash</>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  {bkashStep === "processing" && (
                    <div className="space-y-4">
                      <div className="p-4 bg-[#f8f3f6] rounded-lg border border-[#E2136E]/20">
                        <div className="text-center">
                          <div className="flex justify-center mb-3">
                            <Phone className="h-12 w-12 text-[#E2136E]" />
                          </div>
                          <h3 className="text-lg font-medium mb-2">Payment Processing</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            Complete the payment in bKash app or the opened payment page.
                          </p>

                          {bkashPaymentURL && (
                            <Button
                              type="button"
                              className="mb-4 bg-[#E2136E] hover:bg-[#b81059]"
                              onClick={() => window.open(bkashPaymentURL, "_blank")}
                            >
                              Open bKash Payment Page
                            </Button>
                          )}

                          <div className="flex items-center justify-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setBkashStep("init")}
                            >
                              Cancel
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              disabled={bkashStatusMutation.isPending}
                              onClick={() => bkashStatusMutation.mutate()}
                            >
                              {bkashStatusMutation.isPending ? (
                                <>
                                  <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                                  Checking...
                                </>
                              ) : (
                                <>I've Paid</>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {bkashStep === "complete" && (
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-center">
                        <div className="flex justify-center mb-3 text-green-500">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium mb-2">Payment Successful!</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Your transit card has been topped up successfully.
                        </p>
                        <Button
                          type="button"
                          onClick={() => {
                            setShowPaymentForm(false);
                            setAmount(0);
                            setBkashStep("init");
                          }}
                        >
                          Done
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              <div className="flex justify-center">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="flex items-center gap-1 text-xs"
                  onClick={() => setShowPaymentForm(false)}
                >
                  <ArrowLeft className="h-3 w-3" /> 
                  Change amount
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
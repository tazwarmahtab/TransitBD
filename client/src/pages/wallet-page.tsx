import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { TransitCard, Transaction } from "@shared/schema";
import { Loader2, Plus, RefreshCcw, CreditCard, Receipt, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { TransitCard3D } from "@/components/ui/transit-card-3d";
import { TransactionList } from "@/components/ui/transaction-list";
import { useTranslation } from "react-i18next";
import { 
  ScrollableTabs, 
  ScrollableTabsList, 
  ScrollableTabsTrigger, 
  ScrollableTabsContent,
  ScrollbarStyles
} from "@/components/ui/scrollable-tabs";
import { TopUpDialog } from "@/components/ui/top-up-dialog";
import { AutoRechargeSettings } from "@/components/ui/auto-recharge-settings";
import { SplitPaymentGroups } from "@/components/ui/split-payment-groups";

export default function WalletPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isTopUpDialogOpen, setIsTopUpDialogOpen] = useState(false);

  // Fetch transit card data
  const { 
    data: transitCard,
    isLoading: isLoadingCard,
    error: cardError,
    refetch: refetchCard
  } = useQuery<TransitCard>({
    queryKey: ["transit-card"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/transit-card");
      if (!response.ok) {
        throw new Error("Failed to load transit card");
      }
      return response.json();
    },
    enabled: !!user,
    retry: 3,
    refetchOnWindowFocus: false
  });

  // Fetch transactions
  const {
    data: transactions,
    isLoading: isLoadingTransactions,
  } = useQuery<Transaction[]>({
    queryKey: ["transactions", transitCard?.id],
    queryFn: async () => {
      if (!transitCard?.id) {
        return [];
      }
      const response = await apiRequest("GET", `/api/transactions?cardId=${transitCard.id}`);
      if (!response.ok) {
        throw new Error("Failed to load transactions");
      }
      return response.json();
    },
    enabled: !!transitCard?.id
  });

  // Create card mutation
  const createCardMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/transit-card");
      if (!response.ok) {
        throw new Error("Failed to create transit card");
      }
      return response.json();
    },
    onSuccess: (data: TransitCard) => {
      queryClient.setQueryData(["transit-card"], data);
      toast({
        title: t("wallet.card_created"),
        description: t("wallet.card_created_description"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("wallet.card_creation_failed"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCreateCard = () => {
    createCardMutation.mutate();
  };

  const handleRefreshBalance = () => {
    refetchCard();
  };

  const formatBalance = (balance: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(balance);
  };

  if (isLoadingCard) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (cardError) {
    const isNotFoundError = cardError.message.includes("not found");
    return (
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>{isNotFoundError ? t("wallet.no_card_title") : t("wallet.error_title")}</CardTitle>
            <CardDescription>
              {isNotFoundError ? t("wallet.no_card_description") : cardError.message}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8">
            {isNotFoundError ? (
              <Button onClick={handleCreateCard} disabled={createCardMutation.isPending}>
                {createCardMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t("wallet.create_card")}
              </Button>
            ) : (
              <Button onClick={handleRefreshBalance}>
                {t("common.try_again")}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 pt-16">
      {transitCard ? (
        <div className="flex flex-col items-center">
          {/* Transit Card - Centered card with proper spacing */}
          <div className="flex justify-center w-full mb-6">
            <div className="w-full max-w-sm">
              <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm overflow-hidden">
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-xl font-semibold">Card</CardTitle>
                  <CardDescription className="text-xs">Digital Pass</CardDescription>
                </CardHeader>
                
                <CardContent className="flex justify-center p-0">
                  <div className="transform hover:scale-105 transition-transform duration-300 px-4 pt-2">
                    <TransitCard3D 
                      cardNumber={transitCard.cardNumber}
                      expiryDate="12/26"
                      holderName={user?.username || "Transit User"}
                    />
                  </div>
                </CardContent>
                
                <div className="flex justify-center mt-2 mb-3">
                  <div className="text-center">
                    <div className="text-3xl font-bold tracking-tighter">
                      {formatBalance(Number(transitCard.balance))}
                    </div>
                    <p className="text-xs text-muted-foreground">Balance</p>
                  </div>
                </div>
                
                <CardFooter className="flex justify-center gap-3 px-4 pb-5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefreshBalance}
                    disabled={isLoadingCard}
                    className="rounded-full px-4"
                  >
                    <RefreshCcw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setIsTopUpDialogOpen(true)}
                    className="rounded-full px-4"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Top Up
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>

          {/* Tabs section - Properly centered and consistent with card styling */}
          <div className="w-full max-w-sm mx-auto">
            <ScrollableTabs defaultValue="transactions">
              <ScrollableTabsList className="w-full flex justify-center border-b mb-4">
                <ScrollableTabsTrigger value="transactions" className="text-sm whitespace-nowrap px-3">
                  <Receipt className="h-4 w-4 mr-1.5" />
                  <span className="hidden sm:inline">History</span>
                  <span className="sm:hidden">History</span>
                </ScrollableTabsTrigger>
                <ScrollableTabsTrigger value="payment-methods" className="text-sm whitespace-nowrap px-3">
                  <CreditCard className="h-4 w-4 mr-1.5" />
                  <span className="hidden sm:inline">Payment</span>
                  <span className="sm:hidden">Payment</span>
                </ScrollableTabsTrigger>
                <ScrollableTabsTrigger value="auto-recharge" className="text-sm whitespace-nowrap px-3">
                  <Clock className="h-4 w-4 mr-1.5" />
                  <span className="hidden sm:inline">Auto</span>
                  <span className="sm:hidden">Auto</span>
                </ScrollableTabsTrigger>
                <ScrollableTabsTrigger value="split-payments" className="text-sm whitespace-nowrap px-3">
                  <Users className="h-4 w-4 mr-1.5" />
                  <span className="hidden sm:inline">Split</span>
                  <span className="sm:hidden">Split</span>
                </ScrollableTabsTrigger>
              </ScrollableTabsList>

              <ScrollableTabsContent value="transactions">
                <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Transactions</CardTitle>
                    <CardDescription className="text-xs">Recent activity</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {isLoadingTransactions ? (
                      <div className="flex justify-center py-6">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : transactions && transactions.length > 0 ? (
                      <TransactionList transactions={transactions} />
                    ) : (
                      <div className="text-center py-6 text-muted-foreground">
                        <p className="text-sm">No transactions yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </ScrollableTabsContent>

              <ScrollableTabsContent value="payment-methods">
                <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Payment Methods</CardTitle>
                    <CardDescription className="text-xs">Manage payments</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <Button className="w-full justify-start rounded-full text-sm" variant="outline" size="sm">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Add Method
                    </Button>
                  </CardContent>
                </Card>
              </ScrollableTabsContent>

              <ScrollableTabsContent value="auto-recharge">
                <AutoRechargeSettings transitCardId={transitCard.id} />
              </ScrollableTabsContent>

              <ScrollableTabsContent value="split-payments" className="mt-0">
                <SplitPaymentGroups />
              </ScrollableTabsContent>
            </ScrollableTabs>
            <ScrollbarStyles />
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <Card className="shadow-lg ring-1 ring-border/10 bg-background/70 backdrop-blur-sm w-full max-w-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">No Card</CardTitle>
              <CardDescription className="text-xs">
                Create a card to get started
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-6">
              <Button
                onClick={handleCreateCard}
                disabled={createCardMutation.isPending}
                className="rounded-full"
                size="sm"
              >
                {createCardMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create Card
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <TopUpDialog 
        open={isTopUpDialogOpen}
        onOpenChange={setIsTopUpDialogOpen}
        transitCardId={transitCard?.id}
      />
    </div>
  );
}
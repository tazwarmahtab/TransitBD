import { useTranslation } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { PhysicalCard, TransitCard, Transaction } from "@shared/schema";
import { 
  SiVisa, 
  SiMastercard 
} from "react-icons/si";
import { CircleDollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Navigation } from "@/components/ui/navigation";
import { TransitCard3D } from "@/components/ui/transit-card-3d";
import { PhysicalCardOrder } from "@/components/ui/physical-card-order";
import { useAuth } from "@/hooks/use-auth";
import { PageWrapper } from "@/components/motion";

export default function TransitCardPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [amount, setAmount] = useState("");

  const { data: transitCard } = useQuery<TransitCard>({
    queryKey: ["/api/transit-card"],
  });

  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: physicalCards } = useQuery<PhysicalCard[]>({
    queryKey: ["/api/physical-card/status"],
  });

  const handleTopUp = async (paymentMethod: string) => {
    try {
      await apiRequest("POST", "/api/transactions", {
        transitCardId: transitCard?.id,
        amount: parseFloat(amount),
        type: "TOPUP",
        paymentMethod,
        status: "PENDING"
      });

      queryClient.invalidateQueries({ queryKey: ["/api/transit-card"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });

      toast({
        title: t('transit_card.top_up_success'),
        description: t('transit_card.top_up_success_description'),
      });
      setAmount("");
    } catch (error) {
      toast({
        title: t('transit_card.top_up_error'),
        description: error instanceof Error ? error.message : 'An unknown error occurred',
        variant: "destructive",
      });
    }
  };

  return (
    <PageWrapper>
      <div>
        <Navigation />
        <div className="container mx-auto py-8 pt-24 px-4">
          {/* 3D Transit Card */}
          <div className="flex justify-center mb-8">
            <TransitCard3D
              cardNumber={transitCard?.cardNumber || ""}
              balance={transitCard?.balance?.toString() || "0.00"}
              username={user?.username || ""}
            />
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {/* Top Up Section */}
            <Card>
              <CardHeader>
                <CardTitle>{t('transit_card.top_up')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    type="number"
                    placeholder={t('transit_card.amount')}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleTopUp("BKASH")}
                    >
                      <CircleDollarSign className="mr-2 h-4 w-4" />
                      bKash
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleTopUp("NAGAD")}
                    >
                      Nagad
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleTopUp("VISA")}
                    >
                      <SiVisa className="mr-2 h-4 w-4" />
                      Visa
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleTopUp("MASTERCARD")}
                    >
                      <SiMastercard className="mr-2 h-4 w-4" />
                      Mastercard
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Orders & History */}
            <div className="space-y-8">
              {/* Physical Card Order */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('physical_card.orders')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {physicalCards?.map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            {t(`physical_card.order_status.${order.orderStatus}`)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.orderedAt).toLocaleDateString()}
                          </p>
                        </div>
                        {order.trackingNumber && (
                          <p className="text-sm text-muted-foreground">
                            {order.trackingNumber}
                          </p>
                        )}
                      </div>
                    ))}
                    <PhysicalCardOrder />
                  </div>
                </CardContent>
              </Card>

              {/* Transaction History */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('transit_card.transactions')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto">
                    {transactions?.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            {t(`transit_card.${transaction.type.toLowerCase()}`)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-bold ${
                            transaction.type === "TOPUP" ? "text-green-600" : "text-red-600"
                          }`}>
                            {transaction.type === "TOPUP" ? "+" : "-"}৳{transaction.amount}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {transaction.paymentMethod}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
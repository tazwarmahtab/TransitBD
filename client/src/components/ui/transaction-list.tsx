import { ArrowDown, ArrowUp, Bus, CreditCard, HelpCircle, RefreshCcw, Train, Banknote } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Transaction } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TransactionListProps {
  transactions: Transaction[];
  className?: string;
}

export function TransactionList({ transactions, className }: TransactionListProps) {
  const { t } = useTranslation();

  // Helper to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    }).format(date);
  };

  // Helper to format currency
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Helper to determine transaction icon
  const getTransactionIcon = (transaction: Transaction) => {
    const icons = {
      "top-up": <ArrowDown className="text-green-500" />,
      "payment": <ArrowUp className="text-red-500" />,
      "fare": <ArrowUp className="text-red-500" />,
      "refund": <RefreshCcw className="text-blue-500" />,
      "bus": <Bus />,
      "train": <Train />,
      "payment-card": <CreditCard />,
      "cash": <Banknote className="text-green-500" />,
    };

    // Check transaction type first
    if (transaction.type in icons) {
      return icons[transaction.type as keyof typeof icons];
    }

    // Then check payment method if applicable
    if (transaction.paymentMethod && transaction.paymentMethod in icons) {
      return icons[transaction.paymentMethod as keyof typeof icons];
    }

    // Default icon
    return <HelpCircle className="text-muted-foreground" />;
  };

  return (
    <div className={cn("space-y-1", className)}>
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center">
              {getTransactionIcon(transaction)}
            </div>

            <div>
              <div className="font-medium">
                {transaction.description || t(`transaction.type.${transaction.type}`)}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatDate(transaction.createdAt.toString())}
              </div>
            </div>
          </div>

          <div className={cn(
            "font-semibold",
            transaction.type === "top-up" || transaction.type === "refund" 
              ? "text-green-600 dark:text-green-500" 
              : "text-destructive"
          )}>
            {transaction.type === "top-up" || transaction.type === "refund" 
              ? "+" 
              : "-"}
            {formatAmount(parseFloat(transaction.amount.toString()))}
          </div>
        </div>
      ))}
    </div>
  );
}
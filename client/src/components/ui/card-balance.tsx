import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from './card';
import { Button } from './button';
import { CreditCard, Plus, TrendingUp, ArrowUpRight } from 'lucide-react';
import { Link } from 'wouter';

interface CardBalanceProps {
  balance: number;
  currency?: string;
  trend?: number;
  onTopUp?: () => void;
}

export function CardBalance({ 
  balance, 
  currency = '৳', 
  trend = 0,
  onTopUp 
}: CardBalanceProps) {
  const { t } = useTranslation();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30
      }}
    >
      <Card className="overflow-hidden bg-gradient-to-br from-background/70 to-background/40 backdrop-blur-md border-border/50">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-4">
            <motion.div 
              className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <CreditCard className="h-6 w-6 text-primary" />
            </motion.div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/wallet" className="gap-1 group">
                <span>{t('wallet.details')}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Button>
          </div>

          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">
              {t('wallet.balance')}
            </div>
            <div className="flex items-end gap-2">
              <motion.div 
                className="text-3xl font-bold"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={balance} // Trigger animation on balance change
              >
                {currency}{balance.toLocaleString()}
              </motion.div>
              {trend !== 0 && (
                <motion.div 
                  className={`flex items-center text-sm ${trend > 0 ? 'text-success' : 'text-destructive'}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <TrendingUp className="h-4 w-4 mr-1" />
                  {trend > 0 ? '+' : ''}{trend}%
                </motion.div>
              )}
            </div>
          </div>

          <motion.div 
            className="mt-4"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              className="w-full gap-2" 
              onClick={onTopUp}
              size="lg"
            >
              <Plus className="h-4 w-4" />
              {t('wallet.topUp')}
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
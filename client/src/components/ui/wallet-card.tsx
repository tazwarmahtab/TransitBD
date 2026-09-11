import { PlusCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../lib/utils";

interface WalletCardProps {
  balance: number;
  onAddMoney: () => void;
  className?: string;
}

export function WalletCard({ balance, onAddMoney, className }: WalletCardProps) {
  const { t } = useTranslation();
  
  return (
    <div 
      className={cn(
        "relative overflow-hidden rounded-xl bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-primary-foreground border border-primary/20 shadow-xl",
        className
      )}
    >
      {/* Pattern overlay */}
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
            <linearGradient id="dotgrid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="white" stopOpacity="0.1" />
              <stop offset="100%" stopColor="white" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <rect width="100%" height="100%" fill="url(#dotgrid)" />
        </svg>
      </div>
      
      {/* Glow effect */}
      <div className="absolute -top-20 -right-20 w-60 h-60 bg-white opacity-5 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -left-20 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl"></div>
      
      {/* Card content */}
      <div className="relative p-6">
        <div className="mb-2 text-white/80 font-medium text-sm">
          {t("wallet.balance")}
        </div>
        
        <div className="flex items-center justify-between mb-6">
          <div className="text-4xl font-bold tracking-tight text-white">
            ৳{balance.toLocaleString()}
          </div>
        </div>
        
        <button
          onClick={onAddMoney}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-white/20 hover:bg-white/25 text-white backdrop-blur-sm rounded-lg px-4 py-3 text-sm font-medium transition-all border border-white/20 hover:border-white/30 shadow-sm hover:shadow"
        >
          <PlusCircle className="h-4 w-4" />
          {t("wallet.addMoney")}
        </button>
      </div>
      
      {/* Card chip decoration */}
      <div className="absolute top-6 right-6">
        <svg width="36" height="28" viewBox="0 0 48 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="48" height="36" rx="4" fill="white" fillOpacity="0.15" />
          <rect x="8" y="6" width="32" height="4" rx="1" fill="white" fillOpacity="0.5" />
          <rect x="8" y="14" width="32" height="4" rx="1" fill="white" fillOpacity="0.5" />
          <rect x="8" y="22" width="32" height="4" rx="1" fill="white" fillOpacity="0.5" />
          <rect x="8" y="30" width="32" height="4" rx="1" fill="white" fillOpacity="0.5" />
        </svg>
      </div>
      
      {/* Card brand decoration */}
      <div className="absolute bottom-6 left-6 bg-white/10 backdrop-blur-sm border border-white/20 rounded-md px-3 py-1 text-xs font-medium tracking-wider text-white/90 shadow-sm">
        TRANSIT BD
      </div>
    </div>
  );
}
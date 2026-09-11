import { Home, MapPin, Wallet, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLocation, Link } from "wouter";
import { cn } from "../../lib/utils";
import { useState, useCallback } from "react";
// Import preload functions
import { 
  preloadRoutesComponents, 
  preloadPaymentComponents, 
  preloadProfileComponents 
} from "../lazy-components";

export function MobileNavigation() {
  const { t } = useTranslation();
  const [location] = useLocation();
  const [preloadedRoutes, setPreloadedRoutes] = useState({
    routes: false,
    wallet: false,
    profile: false
  });

  // Preload handlers
  const handlePreloadRoutes = useCallback(() => {
    if (!preloadedRoutes.routes) {
      console.log("Preloading routes components...");
      preloadRoutesComponents();
      setPreloadedRoutes(prev => ({ ...prev, routes: true }));
    }
  }, [preloadedRoutes.routes]);

  const handlePreloadWallet = useCallback(() => {
    if (!preloadedRoutes.wallet) {
      console.log("Preloading wallet components...");
      preloadPaymentComponents();
      setPreloadedRoutes(prev => ({ ...prev, wallet: true }));
    }
  }, [preloadedRoutes.wallet]);

  const handlePreloadProfile = useCallback(() => {
    if (!preloadedRoutes.profile) {
      console.log("Preloading profile components...");
      preloadProfileComponents();
      setPreloadedRoutes(prev => ({ ...prev, profile: true }));
    }
  }, [preloadedRoutes.profile]);

  const navItems = [
    {
      name: t("navigation.home"),
      icon: Home,
      href: "/",
      preloadHandler: null,
    },
    {
      name: t("navigation.routes"),
      icon: MapPin,
      href: "/routes",
      preloadHandler: handlePreloadRoutes,
    },
    {
      name: t("navigation.wallet"),
      icon: Wallet,
      href: "/wallet",
      preloadHandler: handlePreloadWallet,
    },
    {
      name: t("navigation.profile"),
      icon: User,
      href: "/profile",
      preloadHandler: handlePreloadProfile,
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-background/70 backdrop-blur-sm border-t border-border/40 z-50 shadow-md">
      <div className="grid grid-cols-4 h-full">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 transition-all relative",
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground/80"
              )}
              onMouseOver={item.preloadHandler || undefined}
              onFocus={item.preloadHandler || undefined}
              onTouchStart={item.preloadHandler || undefined}
            >
              {isActive && (
                <span className="absolute -top-2 w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              )}
              <div className={cn(
                "relative w-10 h-10 flex items-center justify-center rounded-full transition-all",
                isActive && "bg-primary/10"
              )}>
                <item.icon className={cn(
                  "h-5 w-5 transition-transform", 
                  isActive && "stroke-primary scale-105"
                )} />
              </div>
              <span className={cn(
                "text-xs font-medium",
                isActive ? "opacity-100" : "opacity-70"
              )}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
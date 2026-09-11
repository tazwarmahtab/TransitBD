import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Home, CreditCard, Map, Settings, LogOut, LogIn, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/lib/i18n";
import { useAuth } from "@/hooks/use-auth";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface NavigationItem {
  label: string;
  href: string;
  icon: React.ElementType;
  authRequired?: boolean;
}

export function Navigation() {
  const { t } = useTranslation();
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigation items configuration
  const navItems: NavigationItem[] = [
    { label: t('navigation.home'), href: "/", icon: Home },
    { label: t('navigation.transit_card'), href: "/transit-card", icon: CreditCard, authRequired: true },
    { label: t('navigation.routes'), href: "/routes", icon: Map, authRequired: true },
    { label: t('navigation.dashboard'), href: "/dashboard", icon: Settings, authRequired: true },
  ];

  // Add scroll detection for navbar styling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Handle logout
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  // Filter navigation items based on authentication status
  const filteredNavItems = navItems.filter(
    item => !item.authRequired || (item.authRequired && !!user)
  );

  // Render nav item for desktop and mobile
  const renderNavItem = (item: NavigationItem, isMobile = false) => {
    const isActive = location === item.href;
    const Icon = item.icon;

    return (
      <li key={item.href} className="relative">
        {isMobile ? (
          <SheetClose asChild>
            <Link href={item.href}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 py-6",
                  isActive && "bg-muted/50 font-medium"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Button>
            </Link>
          </SheetClose>
        ) : (
          <Link href={item.href}>
            <Button
              variant="ghost"
              className={cn(
                "px-3 py-2",
                isActive && "bg-muted/50 font-medium"
              )}
            >
              {item.label}
            </Button>
          </Link>
        )}
        {isActive && !isMobile && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary"
            layoutId="navbar-indicator"
          />
        )}
      </li>
    );
  };

  return (
    <nav
      className={cn(
        "fixed top-0 z-40 w-full transition-all duration-300",
        "bg-background/70 backdrop-blur-sm border-b border-border/40 shadow-sm",
        "h-16 supports-[backdrop-filter]:bg-background/70"
      )}
    >
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="relative h-8 w-8 overflow-hidden rounded-full bg-primary">
                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-primary-foreground">
                  J
                </span>
              </div>
              <span className="text-lg font-bold">{t('app.name')}</span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex">
          <ul className="flex items-center gap-1">
            {filteredNavItems.map(item => renderNavItem(item))}
          </ul>
        </div>

        {/* Auth Buttons - Desktop */}
        <div className="hidden md:flex md:items-center md:gap-2">
          {user ? (
            <>
              <Button 
                variant="ghost" 
                size="icon"
                className="rounded-full"
              >
                <User className="h-5 w-5" />
                <span className="sr-only">{t('navigation.profile')}</span>
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
              >
                <LogOut className="mr-2 h-4 w-4" />
                {t('auth.logout')}
              </Button>
            </>
          ) : (
            <>
              <Link href="/join-waitlist">
                <Button variant="outline" size="sm" className="mr-2">
                  {t('waitlist.join')}
                </Button>
              </Link>
              <Link href="/auth">
                <Button variant="default" size="sm">
                  <LogIn className="mr-2 h-4 w-4" />
                  {t('auth.login_or_register')}
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] md:max-w-sm">
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-2">
                    <div className="relative h-8 w-8 overflow-hidden rounded-full bg-primary">
                      <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-primary-foreground">
                        J
                      </span>
                    </div>
                    <span className="text-lg font-bold">{t('app.name')}</span>
                  </div>
                  <SheetClose asChild>
                    <Button variant="ghost" size="icon">
                      <X className="h-5 w-5" />
                      <span className="sr-only">Close</span>
                    </Button>
                  </SheetClose>
                </div>

                {/* User info if logged in */}
                {user && (
                  <div className="flex flex-col items-center justify-center border-b border-muted-foreground/20 py-6">
                    <div className="relative h-16 w-16 overflow-hidden rounded-full bg-primary">
                      <span className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-primary-foreground">
                        {user.username?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                    <p className="mt-2 text-lg font-medium">{user.username}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                )}

                {/* Nav Items - Mobile */}
                <ul className="flex flex-col space-y-1 py-4">
                  {filteredNavItems.map(item => renderNavItem(item, true))}
                </ul>

                {/* Auth Actions - Mobile */}
                <div className="mt-auto border-t border-muted-foreground/20 py-4">
                  {user ? (
                    <SheetClose asChild>
                      <Button 
                        variant="ghost" 
                        className="w-full justify-start gap-3" 
                        onClick={handleLogout}
                        disabled={logoutMutation.isPending}
                      >
                        <LogOut className="h-5 w-5" />
                        {t('auth.logout')}
                      </Button>
                    </SheetClose>
                  ) : (
                    <div className="space-y-2">
                      <SheetClose asChild>
                        <Link href="/join-waitlist">
                          <Button variant="outline" className="w-full gap-3">
                            {t('waitlist.join')}
                          </Button>
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/auth">
                          <Button variant="default" className="w-full gap-3">
                            <LogIn className="h-5 w-5" />
                            {t('auth.login_or_register')}
                          </Button>
                        </Link>
                      </SheetClose>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
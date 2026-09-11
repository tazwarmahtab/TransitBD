import { LogOut } from "lucide-react";
import { Button } from "./button";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "./language-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { motion } from "framer-motion";
import { Link } from "wouter";

export function AppBar() {
  const { user, logoutMutation } = useAuth();
  const { t } = useTranslation();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 h-16 bg-background/60 backdrop-blur-md border-b border-border/40 saturate-150 supports-[backdrop-filter]:bg-background/60"
    >
      <div className="container h-full">
        <div className="flex items-center justify-between h-full">
          <div className="flex items-center gap-2">
            <Link href="/">
              <motion.div
                className="flex items-center gap-2 cursor-pointer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <img src="/logo.svg" alt="TransitBD" className="h-8 w-8" />
                <span className="font-semibold hidden sm:inline-block">TransitBD</span>
              </motion.div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="font-medium text-sm">{user.username[0].toUpperCase()}</span>
                      </div>
                      <span className="hidden sm:inline-block">{user.username}</span>
                    </Button>
                  </motion.div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={() => logoutMutation.mutate()}>
                    <LogOut className="h-4 w-4 mr-2" />
                    {t("auth.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="default" size="sm" asChild>
                <Link href="/auth">
                  {t("auth.login")}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
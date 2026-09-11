import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  variant?: "icon" | "switch" | "minimal";
  className?: string;
  onCheckedChange?: (checked: boolean) => void;
}

export function ThemeToggle({ 
  variant = "icon", 
  className,
  onCheckedChange
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();
  
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (onCheckedChange) {
      onCheckedChange(newTheme === 'dark');
    }
  };
  
  // Simple icon button variant
  if (variant === "icon") {
    return (
      <motion.button 
        onClick={toggleTheme}
        className={cn(
          "w-10 h-10 rounded-full flex items-center justify-center",
          "bg-background hover:bg-muted border border-border/30",
          "text-foreground shadow-sm hover:shadow",
          "transition-all duration-200",
          className
        )}
        whileTap={{ scale: 0.92 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={theme}
            initial={{ opacity: 0, rotate: -30 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, rotate: 30 }}
            transition={{ duration: 0.2 }}
          >
            {theme === "dark" ? (
              <Sun className="h-5 w-5 text-amber-500" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-600" />
            )}
          </motion.div>
        </AnimatePresence>
        <span className="sr-only">{t('toggle_theme', 'Toggle theme')}</span>
      </motion.button>
    );
  }
  
  // Switch style variant
  if (variant === "switch") {
    return (
      <button 
        onClick={toggleTheme}
        className={cn(
          "relative h-8 px-0.5 rounded-full w-16 flex items-center",
          "transition-colors duration-300 ease-in-out",
          theme === "dark" ? "bg-slate-700" : "bg-sky-100",
          "border",
          theme === "dark" ? "border-slate-600" : "border-sky-200",
          className
        )}
      >
        <motion.div 
          className={cn(
            "w-7 h-7 rounded-full flex items-center justify-center",
            "shadow-md border",
            theme === "dark" 
              ? "bg-slate-800 border-slate-700 text-amber-400" 
              : "bg-white border-sky-100 text-sky-600"
          )}
          initial={false}
          animate={{ 
            x: theme === "dark" ? 0 : "100%" 
          }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          {theme === "dark" ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </motion.div>
        <span className="sr-only">{t('toggle_theme', 'Toggle theme')}</span>
      </button>
    );
  }
  
  // Minimal variant (just the icon)
  return (
    <button 
      onClick={toggleTheme}
      className={cn("text-muted-foreground hover:text-foreground", className)}
      aria-label={t('toggle_theme', 'Toggle theme')}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={theme}
          initial={{ opacity: 0, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 2 }}
          transition={{ duration: 0.15 }}
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </motion.div>
      </AnimatePresence>
    </button>
  );
}
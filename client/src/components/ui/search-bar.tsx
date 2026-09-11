import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Search, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  onSearch: (query: string) => void;
  onMenuClick: () => void;
  className?: string;
}

export function SearchBar({ onSearch, onMenuClick, className }: SearchBarProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  const clearSearch = () => {
    setQuery("");
  };
  
  useEffect(() => {
    if (isFocused || query) {
      setIsExpanded(true);
    } else {
      const timer = setTimeout(() => setIsExpanded(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isFocused, query]);

  return (
    <div className={cn("relative", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <motion.button
          type="button"
          onClick={onMenuClick}
          className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-full hover:bg-accent/50"
          whileTap={{ scale: 0.95 }}
          aria-label="Menu"
        >
          <Menu className="h-4.5 w-4.5" />
        </motion.button>

        <motion.input 
          type="search"
          placeholder={t("search.routesAndStops") || "Search routes and stops..."}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          animate={{
            width: isExpanded ? "100%" : "100%",
            boxShadow: isFocused ? "0 2px 8px rgba(0, 0, 0, 0.12)" : "0 1px 3px rgba(0, 0, 0, 0.08)"
          }}
          transition={{ duration: 0.2 }}
          className={cn(
            "w-full h-12 py-3 pl-11 pr-11",
            "bg-background/50 border border-border/50",
            "rounded-full text-sm font-medium",
            "placeholder:text-muted-foreground/70",
            "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40",
            "transition-all duration-200 hover:bg-background/70",
            "backdrop-blur-sm",
            isFocused && "bg-background/80"
          )}
        />

        <AnimatePresence>
          {query && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              type="button"
              onClick={clearSearch}
              className="absolute right-12 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-full"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          className={cn(
            "absolute right-1.5 top-1/2 transform -translate-y-1/2",
            "bg-primary text-primary-foreground",
            "rounded-full w-8 h-8",
            "flex items-center justify-center",
            "shadow-sm hover:shadow transition-all",
            isFocused && "bg-primary/90"
          )}
          whileTap={{ scale: 0.95 }}
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </motion.button>
      </form>

      <AnimatePresence>
        {(isFocused || query) && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden"
          >
            <div className="flex gap-2 mt-2.5 px-1 overflow-x-auto no-scrollbar pb-1.5">
              {['Gulshan', 'Banani', 'Bus 7B', 'Nearest CNG'].map((chip, index) => (
                <motion.div
                  key={chip}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ 
                    opacity: 1, 
                    y: 0,
                    transition: { delay: 0.05 * index, duration: 0.2 } 
                  }}
                  className={cn(
                    "flex-none px-3 py-1.5",
                    "bg-card/80 hover:bg-card",
                    "text-xs font-medium",
                    "rounded-full cursor-pointer",
                    "border border-border/40 shadow-sm",
                    "transition-colors",
                    "hover:border-primary/30 hover:shadow-md"
                  )}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setQuery(chip);
                    onSearch(chip);
                  }}
                >
                  <span className="flex items-center gap-1.5">
                    <Search className="h-3 w-3 text-primary/70" />
                    {chip}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
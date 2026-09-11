import { motion } from 'framer-motion';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, X } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from "lucide-react"; // Added import for AlertTriangle

interface ServiceAlertProps {
  message: string;
  routeId?: string;
  onDismiss?: () => void;
}

export function ServiceAlert({ message, routeId, onDismiss }: ServiceAlertProps) {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-4"
    >
      <div className="relative rounded-xl bg-yellow-500/10 backdrop-blur-sm p-4 shadow-sm border border-yellow-500/20"> {/* Updated Alert styling */}
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100">{message}</p> {/* Updated for better contrast */}
          </div>
          {onDismiss && (
            <Button
              variant="ghost"
              size="icon"
              className="ml-2 h-4 w-4"
              onClick={onDismiss}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
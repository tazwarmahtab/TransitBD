import { useTutorial } from "@/hooks/use-tutorial";
import { useTranslation } from "@/lib/i18n";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./button";
import { cn } from "@/lib/utils";
import { Mic, Volume2, SkipForward } from "lucide-react";
import { useState } from "react";

export function TutorialAvatar() {
  const { currentStep, isActive, nextStep, skipTutorial, language } = useTutorial();
  const { t } = useTranslation();
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!isActive || !currentStep) return null;

  const handleSpeak = async () => {
    setIsSpeaking(true);
    // Here we would integrate with the text-to-speech service
    // For now, we'll just simulate the speaking duration
    setTimeout(() => setIsSpeaking(false), 3000);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className={cn(
          "fixed z-50 p-4 rounded-lg shadow-lg bg-background/95 backdrop-blur-sm",
          currentStep.placement === "left" && "left-4 top-1/2 -translate-y-1/2",
          currentStep.placement === "right" && "right-4 top-1/2 -translate-y-1/2",
          currentStep.placement === "bottom" && "bottom-4 left-1/2 -translate-x-1/2",
          currentStep.placement === "top" && "top-20 left-1/2 -translate-x-1/2"
        )}
      >
        <div className="flex-1 space-y-2 max-w-md">
          <h3 className="font-semibold text-lg">
            {language === "bn" ? currentStep.titleBn : currentStep.title}
          </h3>
          <p className="text-sm text-muted-foreground">
            {language === "bn" ? currentStep.contentBn : currentStep.content}
          </p>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="icon"
                className={cn("transition-colors", isSpeaking && "text-primary")}
                onClick={handleSpeak}
              >
                <Volume2 className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Mic className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={skipTutorial}
                className="text-xs"
              >
                <SkipForward className="h-3 w-3 mr-1" />
                {t("tutorial.skip")}
              </Button>
              <Button size="sm" onClick={nextStep}>
                {t("tutorial.next")}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
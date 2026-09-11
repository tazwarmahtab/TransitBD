import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./button";
import { Card } from "./card";
import { useTranslation } from "@/lib/i18n";
import { useTutorial } from "@/hooks/use-tutorial";
import { X, ArrowRight } from "lucide-react";

export function TutorialTooltip() {
  const { currentStep, isActive, nextStep, skipTutorial } = useTutorial();
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!isActive || !currentStep) return;

    const updatePosition = () => {
      const target = document.querySelector(currentStep.target);
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const placement = currentStep.placement || "bottom";

      let top = 0;
      let left = 0;

      switch (placement) {
        case "top":
          top = rect.top - 10 - 150;
          left = rect.left + rect.width / 2 - 150;
          break;
        case "bottom":
          top = rect.bottom + 10;
          left = rect.left + rect.width / 2 - 150;
          break;
        case "left":
          top = rect.top + rect.height / 2 - 75;
          left = rect.left - 10 - 300;
          break;
        case "right":
          top = rect.top + rect.height / 2 - 75;
          left = rect.right + 10;
          break;
      }

      setPosition({ top, left });

      target.classList.add("ring-2", "ring-primary", "ring-offset-2");

      return () => {
        target.classList.remove("ring-2", "ring-primary", "ring-offset-2");
      };
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [currentStep, isActive]);

  if (!isActive || !currentStep) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          style={{
            position: "absolute",
            top: position.top,
            left: position.left,
          }}
          className="pointer-events-auto"
        >
          <Card className="w-[300px] p-4 shadow-lg">
            <h4 className="font-semibold mb-2">{currentStep.title}</h4>
            <p className="text-sm text-muted-foreground mb-4">
              {currentStep.content}
            </p>
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="icon"
                onClick={skipTutorial}
              >
                <X className="h-4 w-4" />
              </Button>
              <Button size="icon" onClick={nextStep}>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
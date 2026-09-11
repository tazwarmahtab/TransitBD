import { useState, useRef, useEffect } from "react";
import { useVoiceAssistant } from "@/hooks/use-voice-assistant";
import { useTranslation } from "@/lib/i18n";
import { Mic, Loader2, Ear, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { FluidSphere } from "./fluid-sphere";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function VoiceAssistant() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();
  const { 
    isListening, 
    isProcessing, 
    lastResponse,
    transcript, 
    startListening, 
    stopListening,
    resetTranscript
  } = useVoiceAssistant();

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Current language for the assistant
  const currentLanguage = i18n.language;

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        isExpanded
      ) {
        setIsExpanded(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isExpanded]);

  // Handle voice response
  const handleVoiceResponse = (text: string) => {
    setIsSpeaking(true);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = currentLanguage === 'bn' ? 'bn-BD' : 'en-US';
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  // Handle response from voice assistant
  useEffect(() => {
    if (lastResponse && !isSpeaking) {
      handleVoiceResponse(lastResponse);
    }
  }, [lastResponse]);

  const toggleExpand = () => {
    if (!user) {
      toast({
        title: t('voice_assistant.login_required'),
        description: t('voice_assistant.please_login'),
        variant: "destructive",
      });
      return;
    }
    setIsExpanded((prev) => !prev);
  };

  const handleRetry = () => {
    resetTranscript();
    startListening();
  };

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4"
      role="complementary"
      aria-label={t('voice_assistant.title')}
    >
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="w-11/12 sm:w-auto sm:max-w-md mx-auto sm:mx-0"
          >
            <Card className="bg-background border shadow-lg">
              <CardContent className="p-4 pt-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-lg flex items-center">
                    <Mic className="h-4 w-4 mr-2 text-primary" />
                    {t('voice_assistant.title')}
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleExpand}
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex flex-col space-y-3">
                  {transcript && (
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <p className="text-sm font-medium mb-1">
                        {currentLanguage === 'bn' ? 'আপনি বললেন:' : 'You said:'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {transcript}
                      </p>
                    </div>
                  )}

                  {lastResponse && (
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <p className="text-sm font-medium mb-1">
                        {t('voice_assistant.response')}:
                      </p>
                      <p className="text-sm">{lastResponse}</p>
                    </div>
                  )}

                  {isListening && !transcript && (
                    <div className="flex items-center justify-center p-4">
                      <div className="flex items-center space-x-2 animate-pulse">
                        <Ear className="h-4 w-4 text-primary" />
                        <span className="text-sm text-muted-foreground">
                          {currentLanguage === 'bn' ? 'শুনছি...' : 'Listening...'}
                        </span>
                      </div>
                    </div>
                  )}

                  {isProcessing && (
                    <div className="flex items-center justify-center p-2">
                      <Loader2 className="h-4 w-4 animate-spin text-primary mr-2" />
                      <span className="text-sm text-muted-foreground">
                        {currentLanguage === 'bn' ? 'প্রক্রিয়াকরণ হচ্ছে...' : 'Processing...'}
                      </span>
                    </div>
                  )}

                  {transcript && (
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={resetTranscript}
                      >
                        {currentLanguage === 'bn' ? 'মুছুন' : 'Clear'}
                      </Button>
                      <Button 
                        variant="default" 
                        size="sm"
                        onClick={handleRetry}
                      >
                        <Mic className="mr-2 h-4 w-4" />
                        {currentLanguage === 'bn' ? 'আবার চেষ্টা করুন' : 'Try Again'}
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          className="relative"
        >
          <button
            className="relative group bg-background rounded-full shadow-lg border border-muted p-1"
            onClick={(e) => {
              e.preventDefault();
              if (!user) {
                toast({
                  title: t('voice_assistant.login_required'),
                  description: t('voice_assistant.please_login'),
                  variant: "destructive",
                });
                return;
              }
              
              if (isListening) {
                stopListening();
              } else {
                startListening();
              }
            }}
            aria-label={isListening ? t('voice_assistant.stop_listening') : t('voice_assistant.start_listening')}
          >
            <div className="relative">
              <FluidSphere
                isActive={!!user}
                isAnimating={isProcessing}
                isSpeaking={isSpeaking}
                isListening={isListening}
                className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 transition-transform duration-300 group-hover:scale-110 rounded-full overflow-hidden"
              />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300">
                {isListening ? (
                  isProcessing ? (
                    <Loader2 className="h-5 w-5 sm:h-6 sm:w-6 animate-spin text-primary-foreground" />
                  ) : (
                    <Mic className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground animate-pulse" />
                  )
                ) : (
                  <Mic className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                )}
              </div>
            </div>
            
            {/* Tooltip that appears on hover */}
            <span className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              {!user 
                ? t('voice_assistant.login_required')
                : isListening 
                  ? t('voice_assistant.stop_listening') 
                  : t('voice_assistant.start_listening')
              }
            </span>
          </button>
          
          {/* Expand button */}
          <button 
            onClick={toggleExpand}
            className="absolute -top-3 -left-3 bg-background text-primary size-6 rounded-full border border-muted flex items-center justify-center shadow-sm hover:bg-muted transition-colors"
            aria-label={isExpanded ? "Collapse assistant" : "Expand assistant"}
          >
            {isExpanded ? "-" : "+"}
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
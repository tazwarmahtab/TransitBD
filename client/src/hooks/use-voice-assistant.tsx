import { useState, useRef, useEffect, useCallback } from "react";
import { useTranslation } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";

interface VoiceAssistantState {
  isListening: boolean;
  isProcessing: boolean;
  lastResponse: string | null;
  transcript: string | null;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  handleRetry: () => void;
}

export function useVoiceAssistant(): VoiceAssistantState {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const { user } = useAuth();

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResponse, setLastResponse] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  // Reset audio chunks when we start listening
  useEffect(() => {
    if (isListening) {
      audioChunksRef.current = [];
    }
  }, [isListening]);

  // Start listening for voice input
  const startListening = useCallback(async () => {
    try {
      if (!user) {
        toast({
          title: t('voice_assistant.login_required'),
          description: t('voice_assistant.please_login'),
          variant: "destructive",
        });
        return;
      }

      // Check if browser supports recording
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          title: t('voice_assistant.not_supported'),
          description: t('voice_assistant.browser_no_support'),
          variant: "destructive",
        });
        return;
      }

      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup media recorder
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      // Event handlers for the media recorder
      mediaRecorder.onstart = () => {
        setIsListening(true);
        audioChunksRef.current = [];
      };
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = async () => {
        setIsProcessing(true);
        
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
        
        try {
          if (audioChunksRef.current.length === 0) {
            toast({
              title: t('voice_assistant.error'),
              description: t('voice_assistant.processing_failed'),
              variant: "destructive",
            });
            setIsProcessing(false);
            setIsListening(false);
            return;
          }
          
          // Create blob from recorded chunks
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          
          // Prepare form data for API request
          const formData = new FormData();
          formData.append('audio', audioBlob, 'audio.webm');
          
          // Send audio to server for processing
          const response = await apiRequest("POST", "/api/process-voice", formData, {
            formData: true
          });
          
          if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
          }
          
          const result = await response.json();
          setTranscript(result.transcript || result.text);
          setLastResponse(result.response || result.text);
          
        } catch (error) {
          console.error('Voice processing error:', error);
          toast({
            title: t('voice_assistant.error'),
            description: t('voice_assistant.processing_failed'),
            variant: "destructive",
          });
        } finally {
          setIsProcessing(false);
          setIsListening(false);
        }
      };
      
      // Start recording
      mediaRecorder.start();
      
      // Automatically stop after 10 seconds to prevent indefinite recording
      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          stopListening();
        }
      }, 10000);
      
    } catch (error) {
      if ((error as Error).name === 'NotAllowedError' || (error as Error).name === 'PermissionDeniedError') {
        toast({
          title: t('voice_assistant.permission_error'),
          description: t('voice_assistant.microphone_access'),
          variant: "destructive",
        });
      } else {
        console.error('Voice assistant error:', error);
        toast({
          title: t('voice_assistant.error'),
          description: (error as Error).message || 'An unknown error occurred',
          variant: "destructive",
        });
      }
      
      setIsListening(false);
      setIsProcessing(false);
    }
  }, [t, toast, user]);

  // Stop listening and process recorded audio
  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  // Reset transcript
  const resetTranscript = useCallback(() => {
    setTranscript(null);
    setLastResponse(null);
  }, []);

  // Handle retry - reset transcript and start listening again
  const handleRetry = useCallback(() => {
    resetTranscript();
    startListening();
  }, [resetTranscript, startListening]);

  return {
    isListening,
    isProcessing,
    lastResponse,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    handleRetry
  };
}
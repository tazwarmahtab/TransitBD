import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Bot, Mic, Send, X, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Button } from "./button";
import { Textarea } from "./textarea";
import { Avatar } from "./avatar";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface TransitBuddyProps {
  initialPrompt?: string;
  className?: string;
}

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

export function TransitBuddy({ initialPrompt, className }: TransitBuddyProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: initialPrompt 
        ? t("ai.initial_prompt_with_question", { question: initialPrompt })
        : t("ai.initial_prompt"),
      timestamp: new Date(),
    },
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  // Scroll to the bottom of the chat when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);
  
  // Initial prompt handling
  useEffect(() => {
    if (initialPrompt && messages.length === 1) {
      handleSubmit(initialPrompt);
    }
  }, [initialPrompt]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setIsExpanded(false);
    }
  };

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };

  const handleSubmit = async (text?: string) => {
    if (!user) {
      toast({
        title: t("ai.auth_required_title"),
        description: t("ai.auth_required_description"),
        variant: "destructive",
      });
      return;
    }
    
    const messageText = text || message;
    if (!messageText.trim()) return;

    // Add user message to chat
    const userMessage: Message = {
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setIsProcessing(true);

    try {
      const response = await apiRequest("POST", "/api/chat", {
        message: messageText,
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Add assistant response to chat
      const assistantMessage: Message = {
        role: "assistant",
        content: data.response || t("ai.fallback_response"),
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error sending message to AI:", error);
      
      // Add error message
      const errorMessage: Message = {
        role: "assistant",
        content: t("ai.error_response"),
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, errorMessage]);
      
      toast({
        title: t("ai.error_title"),
        description: t("ai.error_description"),
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const startRecording = async () => {
    if (!user) {
      toast({
        title: t("ai.auth_required_title"),
        description: t("ai.auth_required_description"),
        variant: "destructive",
      });
      return;
    }
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        await sendAudioToServer(audioBlob);
        
        // Stop all tracks in the stream to release the microphone
        stream.getTracks().forEach((track) => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error starting recording:", error);
      
      toast({
        title: t("ai.recording_error_title"),
        description: t("ai.recording_error_description"),
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendAudioToServer = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    try {
      // Create a FormData object to send the audio file
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.wav");
      
      // Add a loading message
      const loadingMessage: Message = {
        role: "user",
        content: t("ai.processing_audio"),
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, loadingMessage]);
      
      const response = await fetch("/api/process-voice", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Replace the loading message with the recognized text
      setMessages((prev) =>
        prev.map((msg, index) =>
          index === prev.length - 1
            ? { ...msg, content: data.text || t("ai.unrecognized_speech") }
            : msg
        )
      );
      
      // Add the assistant response
      const assistantMessage: Message = {
        role: "assistant",
        content: data.response || t("ai.fallback_response"),
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error processing audio:", error);
      
      // Update the loading message with an error
      setMessages((prev) =>
        prev.map((msg, index) =>
          index === prev.length - 1
            ? { ...msg, content: t("ai.voice_processing_error") }
            : msg
        )
      );
      
      toast({
        title: t("ai.voice_error_title"),
        description: t("ai.voice_error_description"),
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("default", {
      hour: "numeric",
      minute: "numeric",
    }).format(date);
  };

  return (
    <>
      {/* Transit Buddy toggle button */}
      <Button
        variant="default"
        size="icon"
        className={cn(
          "fixed bottom-20 right-4 h-12 w-12 rounded-full shadow-lg z-50 bg-primary text-primary-foreground",
          isOpen && "bg-destructive hover:bg-destructive/90"
        )}
        onClick={handleToggle}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
      </Button>

      {/* Transit Buddy chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              height: isExpanded ? "85vh" : "auto",
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "fixed bottom-20 right-4 w-[calc(100%-2rem)] sm:w-96 rounded-lg shadow-lg z-40 overflow-hidden bg-background border",
              className
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b bg-muted/50">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8 border">
                  <Bot className="h-4 w-4" />
                </Avatar>
                <div>
                  <h3 className="font-medium text-sm">{t("ai.transit_buddy")}</h3>
                  <p className="text-xs text-muted-foreground">{t("ai.ai_assistant")}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleExpand}
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronUp className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Messages */}
            <div
              className={cn(
                "p-3 overflow-y-auto",
                isExpanded ? "h-[calc(85vh-10rem)]" : "max-h-96"
              )}
            >
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex mb-3 gap-2",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <Avatar className="h-8 w-8 mt-0.5 bg-primary text-primary-foreground">
                      <Bot className="h-4 w-4" />
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "rounded-lg p-3 max-w-[75%]",
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p
                      className={cn(
                        "text-xs mt-1",
                        msg.role === "user"
                          ? "text-primary-foreground/80"
                          : "text-muted-foreground"
                      )}
                    >
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                  {msg.role === "user" && (
                    <Avatar className="h-8 w-8 mt-0.5 border">
                      <div className="font-semibold text-xs">You</div>
                    </Avatar>
                  )}
                </div>
              ))}
              {isProcessing && (
                <div className="flex justify-start mb-3 gap-2">
                  <Avatar className="h-8 w-8 mt-0.5 bg-primary text-primary-foreground">
                    <Bot className="h-4 w-4" />
                  </Avatar>
                  <div className="rounded-lg p-3 max-w-[75%] bg-muted">
                    <div className="flex gap-1.5 items-center">
                      <div className="h-2 w-2 rounded-full bg-foreground/60 animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="h-2 w-2 rounded-full bg-foreground/60 animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="h-2 w-2 rounded-full bg-foreground/60 animate-bounce"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t bg-background">
              <div className="flex items-end gap-2">
                <Textarea
                  placeholder={t("ai.type_message")}
                  className="min-h-10 max-h-20"
                  value={message}
                  onChange={handleInputChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  disabled={isProcessing}
                />
                <div className="flex flex-col gap-2">
                  <Button
                    variant={isRecording ? "destructive" : "outline"}
                    size="icon"
                    className="h-10 w-10"
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isProcessing}
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                  <Button
                    className="h-10 w-10"
                    size="icon"
                    onClick={() => handleSubmit()}
                    disabled={!message.trim() || isProcessing}
                  >
                    {isProcessing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
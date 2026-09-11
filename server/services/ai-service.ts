import OpenAI from "openai";
import { storage } from "../storage";

// The newest OpenAI model is "gpt-4o" which was released May 13, 2024. Do not change this unless explicitly requested by the user
const DEFAULT_MODEL = "gpt-4o";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ConversationContext {
  lastIntent: string;
  preferredLanguage: string;
  lastLocation: string;
  transitPreferences: string[];
  dailyRoutes?: {
    from: string;
    to: string;
    preferredTime: string;
    frequency: string[];
  }[];
  messageHistory?: {
    role: "user" | "assistant";
    content: string;
  }[];
}

export class AIService {
  private conversationContext: Map<string, ConversationContext> = new Map();

  constructor() {
    // Pre-initialize with default context
    const defaultContext: ConversationContext = {
      lastIntent: "greeting",
      preferredLanguage: "en",
      lastLocation: "",
      transitPreferences: [],
      messageHistory: []
    };
    this.conversationContext.set("default", defaultContext);
  }

  async handleUserInput(userId: string, input: string, language: string = 'en'): Promise<{
    response: string;
    intent?: string;
  }> {
    try {
      // Get or create user context
      const context = this.getOrCreateContext(userId);
      
      // Set preferred language from explicit parameter
      if (language) {
        context.preferredLanguage = language;
      }
      
      // Add current message to history
      if (!context.messageHistory) {
        context.messageHistory = [];
      }
      
      context.messageHistory.push({ role: "user", content: input });
      
      // Keep history limited to last 10 messages to control token usage
      if (context.messageHistory.length > 10) {
        context.messageHistory = context.messageHistory.slice(
          context.messageHistory.length - 10
        );
      }

      // Analyze the intent of the user's message
      const intent = await this.analyzeIntent(input, context);
      
      // Update context
      this.updateContext(userId, intent, input);
      
      // Format history as proper chat messages for OpenAI
      const chatMessages = [
        {
          role: "system" as const,
          content: this.getSystemPrompt(context)
        },
        ...context.messageHistory.map(msg => ({
          role: msg.role as "user" | "assistant",
          content: msg.content
        }))
      ];

      let response: string;
      
      // If OpenAI API is not available, use mock responses
      if (!process.env.OPENAI_API_KEY) {
        response = this.getMockResponse(intent, language);
      } else {
        // Call OpenAI API
        const completion = await openai.chat.completions.create({
          model: DEFAULT_MODEL,
          messages: chatMessages,
          temperature: 0.7,
          max_tokens: 500
        });
        
        response = completion.choices[0].message.content || "";
      }
      
      // Add assistant response to history
      context.messageHistory.push({ role: "assistant", content: response });
      
      return {
        response,
        intent
      };
    } catch (error) {
      console.error("Error in handleUserInput:", error);
      
      // Provide appropriate fallback response
      const useBengali = language === 'bn';
      const fallbackResponse = useBengali
        ? "দুঃখিত, আমি এই মুহূর্তে আপনার অনুরোধ বুঝতে সমস্যা হচ্ছে। অনুগ্রহ করে কিছুক্ষণ পরে আবার চেষ্টা করুন।"
        : "I'm sorry, I'm having trouble understanding your request right now. Please try again later.";
      
      return {
        response: fallbackResponse,
        intent: "error"
      };
    }
  }

  private getOrCreateContext(userId: string): ConversationContext {
    if (!this.conversationContext.has(userId)) {
      this.conversationContext.set(userId, {
        lastIntent: "greeting",
        preferredLanguage: "en",
        lastLocation: "",
        transitPreferences: [],
        messageHistory: []
      });
    }
    
    return this.conversationContext.get(userId)!;
  }

  private async analyzeIntent(input: string, context: ConversationContext): Promise<string> {
    // Intent classification is important for contextual responses
    const intents = [
      { name: "greeting", keywords: ["hello", "hi", "hey", "greetings", "namaste", "salam", "assalamu", "হ্যালো", "আসসালামু"] },
      { name: "farewell", keywords: ["bye", "goodbye", "see you", "later", "আবার দেখা", "বিদায়"] },
      { name: "route_query", keywords: ["route", "way", "path", "directions", "get to", "travel to", "go to", "রুট", "পথ", "যেতে"] },
      { name: "schedule_query", keywords: ["schedule", "time", "when", "arrival", "next", "সময়সূচী", "কখন"] },
      { name: "fare_query", keywords: ["fare", "cost", "price", "ticket", "pay", "ভাড়া", "মূল্য", "টিকেট"] },
      { name: "location_query", keywords: ["where", "location", "place", "stop", "station", "কোথায়", "স্টেশন"] },
      { name: "transit_card", keywords: ["card", "transit card", "balance", "top up", "recharge", "কার্ড", "ব্যালেন্স", "রিচার্জ"] },
      { name: "help", keywords: ["help", "support", "assist", "can you", "how to", "সাহায্য", "কিভাবে"] }
    ];
    
    // If OpenAI API is not available, use simple keyword matching
    if (!process.env.OPENAI_API_KEY) {
      const inputLower = input.toLowerCase();
      for (const intent of intents) {
        for (const keyword of intent.keywords) {
          if (inputLower.includes(keyword.toLowerCase())) {
            return intent.name;
          }
        }
      }
      return "general_query"; // Default intent
    }
    
    try {
      // Use OpenAI for sophisticated intent classification
      const prompt = `
        Classify the following user input into one of these categories: 
        greeting, farewell, route_query, schedule_query, fare_query, location_query, transit_card, help, general_query.
        
        User input: "${input}"
        
        Intent (single word only):
      `;
      
      const completion = await openai.chat.completions.create({
        model: DEFAULT_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
        max_tokens: 20
      });
      
      const predictedIntent = completion.choices[0].message.content || "general_query";
      return predictedIntent.trim().toLowerCase().split(/\s+/)[0];
    } catch (error) {
      console.error("Intent analysis error:", error);
      // Fallback to keyword matching
      const inputLower = input.toLowerCase();
      for (const intent of intents) {
        for (const keyword of intent.keywords) {
          if (inputLower.includes(keyword.toLowerCase())) {
            return intent.name;
          }
        }
      }
      return "general_query";
    }
  }

  async processSpeechCommand(audioBuffer: Buffer): Promise<string> {
    if (!process.env.OPENAI_API_KEY) {
      // For demonstration without the API key, return a mock response
      return "Show me how to get to Gulshan from Dhanmondi.";
    }
    
    try {
      const transcription = await openai.audio.transcriptions.create({
        file: new File([audioBuffer], "audio.webm", { type: "audio/webm" }),
        model: "whisper-1",
      });
      
      return transcription.text;
    } catch (error) {
      console.error("Speech processing error:", error);
      throw new Error("Failed to process speech. Please try again or use text input.");
    }
  }

  async textToSpeech(text: string, language: string = 'en'): Promise<Buffer> {
    if (!process.env.OPENAI_API_KEY) {
      // For demonstration without the API key, return an empty buffer
      return Buffer.from([]);
    }
    
    try {
      // Voice selection based on language
      const voice = language === 'bn' ? 'nova' : 'alloy';
      
      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice,
        input: text,
      });
      
      // Convert to buffer
      const buffer = Buffer.from(await mp3.arrayBuffer());
      return buffer;
    } catch (error) {
      console.error("Text-to-speech error:", error);
      throw new Error("Failed to generate speech. Please try again later.");
    }
  }

  private updateContext(userId: string, intent: string, input: string) {
    const context = this.getOrCreateContext(userId);
    
    // Update context with new intent and any extracted information
    context.lastIntent = intent;
    
    // Extract location data from input
    const locationMatches = input.match(/(from|to)\s+([A-Za-z\s]+)/g);
    if (locationMatches && locationMatches.length > 0) {
      const locationString = locationMatches[0];
      if (locationString.includes("from")) {
        const location = locationString.replace(/from\s+/i, "").trim();
        context.lastLocation = location;
      }
    }
    
    // Save updated context
    this.conversationContext.set(userId, context);
  }

  private getSystemPrompt(context: ConversationContext): string {
    const basePrompt = `You are TransitBuddy, an AI assistant for Bangladesh's transit system.
      
      Current date: ${new Date().toLocaleString()}
      User's preferred language: ${context.preferredLanguage}
      
      IMPORTANT GUIDELINES:
      1. If the user's preferred language is 'bn', respond in Bengali (Bangla) language.
      2. Keep responses concise and focused on transit-related information.
      3. When suggesting routes, include estimated times, costs, and transportation options.
      4. For location queries, mention nearby transit options and landmarks.
      5. Be helpful, friendly, and respectful of local cultural nuances.
      6. Show costs in Bangladeshi Taka (৳).
      7. Use 24-hour time format (e.g., 14:30 instead of 2:30 PM).
      
      Available transit options in Bangladesh:
      - Bus (City bus, Inter-city bus)
      - Train (Metro Rail, Inter-city train)
      - CNG Auto-rickshaw
      - Taxi
      - Ride-sharing services
      - Ferry/Launch (for river crossings)
      
      Popular locations in Dhaka:
      - Gulshan, Banani, Uttara (Northern areas)
      - Dhanmondi, Mohammadpur (Western areas)
      - Motijheel, Paltan (Central business district)
      - Mirpur, Pallabi (Northwestern areas)
      - Old Dhaka, Wari (Southern areas)
      
      Remember to emphasize safety tips when appropriate, especially for night travel or for women travelers.`;
    
    return basePrompt;
  }

  private getMockResponse(intent: string, language: string): string {
    const useBengali = language === 'bn';
    
    const responses: Record<string, { en: string; bn: string }> = {
      greeting: {
        en: "Hello! I'm TransitBuddy, your guide to getting around Bangladesh. How can I help you today?",
        bn: "হ্যালো! আমি ট্রানজিট বাডি, বাংলাদেশে চলাফেরার ক্ষেত্রে আপনার গাইড। আজ আমি কিভাবে আপনাকে সাহায্য করতে পারি?"
      },
      farewell: {
        en: "Goodbye! Have a safe journey. Feel free to ask for help anytime you need transit assistance.",
        bn: "বিদায়! নিরাপদ যাত্রা হোক। যখনই যাতায়াত সহায়তা প্রয়োজন হবে তখনই আমার সাহায্য নিতে দ্বিধা করবেন না।"
      },
      route_query: {
        en: "To find the best route, I'll need to know your starting point and destination. Could you tell me where you're leaving from and where you want to go?",
        bn: "সেরা রুট খুঁজে পেতে, আমার আপনার শুরুর পয়েন্ট এবং গন্তব্য জানতে হবে। আপনি কোথা থেকে যাচ্ছেন এবং কোথায় যেতে চান তা কি আমাকে বলতে পারেন?"
      },
      schedule_query: {
        en: "I can help you find schedule information. Which transportation service are you interested in, and for which route?",
        bn: "আমি আপনাকে সময়সূচী সম্পর্কে তথ্য খুঁজে পেতে সাহায্য করতে পারি। আপনি কোন পরিবহন সেবা এবং কোন রুটে আগ্রহী?"
      },
      fare_query: {
        en: "Fares vary depending on the route and type of transportation. Can you tell me which specific route or service you're asking about?",
        bn: "রুট এবং পরিবহনের ধরণের উপর নির্ভর করে ভাড়া পরিবর্তিত হয়। আপনি কোন নির্দিষ্ট রুট বা সেবা সম্পর্কে জিজ্ঞাসা করছেন তা কি আমাকে বলতে পারেন?"
      },
      location_query: {
        en: "I can help you find transit options near specific locations. Which place are you looking for?",
        bn: "আমি আপনাকে নির্দিষ্ট স্থানের কাছাকাছি পরিবহন বিকল্পগুলি খুঁজে পেতে সাহায্য করতে পারি। আপনি কোন জায়গা খুঁজছেন?"
      },
      transit_card: {
        en: "The transit card allows you to pay for multiple transportation services. You can check your balance and top up your card in the wallet section of this app.",
        bn: "ট্রানজিট কার্ড আপনাকে একাধিক পরিবহন সেবার জন্য অর্থ প্রদান করতে দেয়। আপনি এই অ্যাপের ওয়ালেট বিভাগে আপনার ব্যালেন্স চেক করতে এবং আপনার কার্ড টপ আপ করতে পারেন।"
      },
      help: {
        en: "I can help with finding routes, checking schedules, calculating fares, locating stops/stations, and providing transit tips. What specifically do you need help with?",
        bn: "আমি রুট খোঁজা, সময়সূচী চেক করা, ভাড়া হিসাব করা, স্টপ/স্টেশন খোঁজা এবং পরিবহন টিপস প্রদান করতে সাহায্য করতে পারি। আপনার কোন বিষয়ে সাহায্য প্রয়োজন?"
      },
      general_query: {
        en: "I'm here to help with all your transit needs in Bangladesh. What would you like to know about getting around?",
        bn: "আমি বাংলাদেশে আপনার সমস্ত পরিবহন প্রয়োজনে সাহায্য করতে এখানে আছি। চলাফেরা সম্পর্কে আপনি কী জানতে চান?"
      },
      error: {
        en: "I'm having trouble understanding your request right now. Please try again or rephrase your question.",
        bn: "আমি এই মুহূর্তে আপনার অনুরোধ বুঝতে সমস্যা হচ্ছে। অনুগ্রহ করে আবার চেষ্টা করুন বা আপনার প্রশ্ন পুনরায় লিখুন।"
      }
    };
    
    // Return appropriate response based on intent and language
    if (responses[intent]) {
      return useBengali ? responses[intent].bn : responses[intent].en;
    }
    
    // Default response
    return useBengali 
      ? "আমি আপনাকে সাহায্য করতে এখানে আছি। আপনি কিভাবে যাতায়াত করতে চান?" 
      : "I'm here to help you. How would you like to travel?";
  }
}

export const aiService = new AIService();
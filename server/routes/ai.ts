import { Router } from "express";
import { requireAuth } from "../auth";
import { aiService } from "../services/ai-service";
import { type UploadedFile } from "@shared/schema";
import { storage } from "../storage";
import { v4 as uuidv4 } from "uuid";

const router = Router();

// Format routes data for easier consumption by AI
function formatRoutesResponse(routes: any[], language: string): string {
  if (routes.length === 0) {
    return language === "bn" 
      ? "কোন রুট পাওয়া যায়নি।" 
      : "No routes found.";
  }

  return routes.map(route => {
    const start = typeof route.startLocation === 'string' 
      ? route.startLocation 
      : route.startLocation?.name || 'Unknown';
    
    const end = typeof route.endLocation === 'string' 
      ? route.endLocation 
      : route.endLocation?.name || 'Unknown';
    
    const routeInfo = language === "bn"
      ? `রুট নাম: ${route.name}\nশুরু: ${start}\nশেষ: ${end}\nভাড়া: ${route.fare || 'অজানা'}`
      : `Route name: ${route.name}\nStart: ${start}\nEnd: ${end}\nFare: ${route.fare || 'Unknown'}`;
    
    return routeInfo;
  }).join("\n\n");
}

function getTextForSpeech(text: string): string {
  // Truncate long text for TTS to avoid hitting limits
  const maxLength = 1000;
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength - 3) + "...";
}

// Chat endpoint for AI assistant
router.post("/chat", requireAuth, async (req, res) => {
  try {
    const { message, language = "en" } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const response = await aiService.handleUserInput(
      req.user!.id.toString(),
      message,
      language
    );

    res.json(response);
  } catch (error) {
    console.error("Error handling user input:", error);
    res.status(500).json({
      response: "I'm having trouble understanding your request right now. Please try again later.",
      error: "AI service error",
    });
  }
});

// Voice processing endpoint
router.post("/voice", requireAuth, async (req, res) => {
  try {
    const audioFile = req.files?.audio as UploadedFile;
    
    if (!audioFile) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    // Process the speech
    const text = await aiService.processSpeechCommand(audioFile.data);
    
    // Process the text command
    const response = await aiService.handleUserInput(
      req.user!.id.toString(),
      text
    );
    
    // Add the recognized text to the response
    response.text = text;
    
    res.json(response);
  } catch (error: any) {
    console.error("Error processing voice command:", error);
    res.status(500).json({
      error: error.message || "Failed to process voice command",
      text: "Could not recognize your speech",
      response: "Sorry, I couldn't process your voice command. Please try again or use text input instead."
    });
  }
});

// Get transit directions
router.post("/directions", requireAuth, async (req, res) => {
  try {
    const { from, to, preferences } = req.body;
    
    if (!from || !to) {
      return res.status(400).json({ error: "From and to locations are required" });
    }
    
    // Get routes from the AI service
    const routes = await storage.getRoutes();
    
    // Format routes for AI consumption
    const routesText = formatRoutesResponse(routes, preferences?.language || "en");
    
    // Generate AI response with transit options
    const response = await aiService.handleUserInput(
      req.user!.id.toString(),
      `I need to travel from ${from} to ${to}. What's the best route?`,
      preferences?.language || "en"
    );
    
    res.json({
      routes: routes,
      formatted_routes: routesText,
      ai_response: response.response
    });
  } catch (error) {
    console.error("Error getting directions:", error);
    res.status(500).json({ error: "Failed to get directions" });
  }
});

// Text-to-speech endpoint
router.post("/tts", requireAuth, async (req, res) => {
  try {
    const { text, language = "en" } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }
    
    // Process text for speech
    const processedText = getTextForSpeech(text);
    
    // Generate unique filename
    const filename = `${uuidv4()}.mp3`;
    
    // Get TTS audio from AI service
    const audioBuffer = await aiService.textToSpeech(processedText, language);
    
    // Set response headers for audio file
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    // Send the audio buffer
    res.send(audioBuffer);
  } catch (error) {
    console.error("Error generating speech:", error);
    res.status(500).json({ error: "Failed to generate speech" });
  }
});

export default router;
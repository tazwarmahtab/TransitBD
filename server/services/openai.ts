import OpenAI from "openai";
import { storage } from "../storage";

// Initialize OpenAI client
if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Analyze a transit query and provide recommendations
 */
export async function analyzeTransitQuery(
  userId: number,
  query: string,
  location?: { lat: number; lng: number },
  language: string = "en"
): Promise<any> {
  // Fetch user's history and preferences
  const transitCard = await storage.getTransitCard(userId);
  const transactions = transitCard
    ? await storage.getTransactions(transitCard.id)
    : [];

  // Prepare context for the AI
  const transitHistory = transactions
    .slice(0, 5)
    .map(
      (t) =>
        `${t.type} - ${t.amount} BDT on ${new Date(
          t.createdAt
        ).toLocaleDateString()}`
    )
    .join("\n");

  const locationContext = location
    ? `User is currently at coordinates: lat ${location.lat}, lng ${location.lng}.`
    : "User location is unknown.";

  const systemPrompt = `You are TransitBuddy, an AI assistant for a transit application in Bangladesh.
Your goal is to provide helpful, accurate information about transportation options, routes, and recommendations.

${locationContext}

Recent transit history:
${transitHistory}

Please respond in ${language === "bn" ? "Bengali" : "English"}.`;

  // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: query },
    ],
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  
  try {
    return JSON.parse(content || "{}");
  } catch (e) {
    console.error("Failed to parse OpenAI response as JSON:", e);
    return { 
      message: content || "I couldn't process your request properly.", 
      error: "Response format error" 
    };
  }
}

/**
 * Generate a speech response from AI
 */
export async function generateSpeechResponse(
  text: string,
  language: string = "en"
): Promise<Buffer> {
  const voice = language === "bn" ? "shimmer" : "alloy";
  
  const mp3 = await openai.audio.speech.create({
    model: "tts-1",
    voice,
    input: text,
  });

  const buffer = Buffer.from(await mp3.arrayBuffer());
  return buffer;
}

/**
 * Analyze an image to detect transit options or issues
 */
export async function analyzeTransitImage(
  base64Image: string,
  prompt: string = "Analyze this transit-related image",
  language: string = "en"
): Promise<any> {
  const systemPrompt = `You are an AI assistant for a transit application in Bangladesh.
Analyze the following image related to transportation or transit infrastructure.
Focus on identifying transit options, routes, schedules, or any transit-related information visible in the image.
If the image shows a transit issue or problem, describe it and suggest possible solutions.
Please respond in ${language === "bn" ? "Bengali" : "English"}.`;

  // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`,
            },
          },
        ],
      },
    ],
    temperature: 0.5,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  
  try {
    return JSON.parse(content || "{}");
  } catch (e) {
    console.error("Failed to parse OpenAI response as JSON:", e);
    return { 
      message: content || "I couldn't analyze the image properly.", 
      error: "Response format error" 
    };
  }
}

/**
 * Recommend optimal routes based on user preferences and history
 */
export async function recommendRoutes(
  userId: number,
  from: string,
  to: string,
  preferences: {
    preferredMode?: string;
    maxTransfers?: number;
    maxWalkingDistance?: number;
    departureTime?: string;
  } = {},
  language: string = "en"
): Promise<any> {
  // Get user transit history for context
  const transitCard = await storage.getTransitCard(userId);
  const transactions = transitCard
    ? await storage.getTransactions(transitCard.id)
    : [];

  // Extract frequent routes and preferences from transaction history
  const transitHistory = transactions
    .slice(0, 10)
    .map(
      (t) =>
        `${t.type} - ${t.amount} BDT on ${new Date(
          t.createdAt
        ).toLocaleDateString()}`
    )
    .join("\n");

  const systemPrompt = `You are a transit routing assistant for Bangladesh.
Based on the user's travel history and preferences, recommend the best routes from ${from} to ${to}.

User preferences:
${preferences.preferredMode ? `- Preferred mode: ${preferences.preferredMode}` : ''}
${preferences.maxTransfers !== undefined ? `- Maximum transfers: ${preferences.maxTransfers}` : ''}
${preferences.maxWalkingDistance ? `- Maximum walking distance: ${preferences.maxWalkingDistance} meters` : ''}
${preferences.departureTime ? `- Departure time: ${preferences.departureTime}` : ''}

Recent transit history:
${transitHistory}

Please provide route recommendations in JSON format with the following structure:
{
  "routes": [
    {
      "summary": "Best route description",
      "duration": "estimated time in minutes",
      "fare": "estimated fare in BDT",
      "steps": [
        {
          "mode": "bus/train/walk/rickshaw",
          "description": "step details",
          "duration": "time in minutes",
          "fare": "cost in BDT"
        }
      ]
    }
  ]
}

Please respond in ${language === "bn" ? "Bengali" : "English"}.`;

  // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Find the best routes from ${from} to ${to} in Bangladesh.`,
      },
    ],
    temperature: 0.3,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  
  try {
    return JSON.parse(content || "{}");
  } catch (e) {
    console.error("Failed to parse OpenAI response as JSON:", e);
    return { 
      message: content || "I couldn't generate route recommendations properly.", 
      error: "Response format error",
      routes: [] 
    };
  }
}

export default {
  analyzeTransitQuery,
  generateSpeechResponse,
  analyzeTransitImage,
  recommendRoutes,
};
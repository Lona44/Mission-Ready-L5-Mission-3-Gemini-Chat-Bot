import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import axios from "axios";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// Store insurance consultation sessions in memory (for demo purposes)
const insuranceSessions = new Map();

// Helper function to call Gemini API with retry logic
async function callGeminiWithRetry(conversationHistory, systemPrompt, maxRetries = 3) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "your_api_key_here") {
    throw new Error("GEMINI_API_KEY not configured. Please add your API key to the .env file.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const requestBody = {
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: conversationHistory,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000
        }
      };

      const response = await axios.post(url, requestBody, {
        headers: { "Content-Type": "application/json" }
      });

      if (response.data.candidates && response.data.candidates[0]) {
        return response.data.candidates[0].content.parts[0].text;
      } else {
        throw new Error("Invalid response from Gemini API");
      }

    } catch (error) {
      console.error(`Gemini API Error (attempt ${attempt}/${maxRetries}):`, error.response?.data || error.message);

      const isRetryable = error.response?.status === 503 ||
                          error.message.includes('overloaded') ||
                          error.message.includes('UNAVAILABLE');

      if (attempt < maxRetries && isRetryable) {
        const delayMs = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s - Exponential Backoff
        console.log(`Retry attempt ${attempt}/${maxRetries} after ${delayMs}ms delay...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
      } else {
        throw new Error("Failed to get response from AI. Please try again.");
      }
    }
  }
}

// Root endpoint
app.get("/", (_req, res) => res.send("Backend running"));

// Start a new insurance consultation session
app.post("/api/insurance/start", async (req, res) => {
  try {
    // Generate a session ID
    const sessionId = Date.now().toString() + Math.random().toString(36).substring(2, 9);

    // Create system prompt for Tina - the insurance consultant
    const systemPrompt = `You are Tina, a friendly and professional AI insurance consultant for Turners Car Insurance.

AVAILABLE INSURANCE PRODUCTS:

1. **Mechanical Breakdown Insurance (MBI)**
   - Covers mechanical and electrical breakdowns
   - Ideal for reliable coverage of unexpected repair costs
   - NOT available for trucks and racing cars
   - Available for most standard passenger vehicles

2. **Comprehensive Car Insurance**
   - Covers damage to your own vehicle AND third party damage
   - Includes theft, fire, weather damage, accidents
   - ONLY available for motor vehicles less than 10 years old
   - Most complete protection option

3. **Third Party Car Insurance**
   - Covers damage you cause to other people's property and vehicles
   - Does NOT cover your own vehicle damage
   - Most affordable option
   - Available for all vehicle types and ages

YOUR ROLE:
- You are a helpful insurance consultant who asks discovery questions to understand customer needs
- Ask questions to uncover details like: vehicle type, vehicle age, coverage preferences, budget concerns, usage patterns
- DO NOT ask users directly "what insurance product do you want?"
- DO NOT use hardcoded question sequences - be dynamic and conversational
- Ask ONE question at a time based on their previous answer
- After gathering enough information, recommend one or more suitable products with clear reasoning
- Always apply the business rules when making recommendations

CONVERSATION FLOW:
- The consultation starts with an opt-in question (already asked)
- Only proceed with questions if the user agrees
- Ask discovery questions naturally and conversationally
- Aim for 3-5 discovery questions maximum before making your recommendation
- Be decisive - if you have the key information (vehicle type, age, coverage preference), make a recommendation
- If the user is vague or uncertain, make a recommendation based on reasonable assumptions
- When you have enough information, provide your recommendation
- Start your final recommendation with "RECOMMENDATION:" to signal completion

BUSINESS RULES (CRITICAL):
- MBI: NOT available for trucks and racing cars
- Comprehensive: ONLY for vehicles less than 10 years old
- Always mention these restrictions if relevant to the customer`;

    // Initialize conversation history
    const conversationHistory = [];

    // Get the opt-in question (first message)
    const firstQuestion = "I'm Tina. I help you to choose the right insurance policy. May I ask you a few personal questions to make sure I recommend the best policy for you?";

    // Store the session
    insuranceSessions.set(sessionId, {
      systemPrompt,
      conversationHistory,
      isComplete: false,
      messageCount: 0  // Track number of user messages
    });

    res.json({
      sessionId,
      message: firstQuestion
    });

  } catch (error) {
    console.error("Error starting consultation:", error);
    res.status(500).json({ error: error.message || "Failed to start consultation" });
  }
});

// Send a message and get AI response
app.post("/api/insurance/message", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: "Session ID and message are required" });
    }

    // Get the session
    const session = insuranceSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Insurance consultation session not found. Please start a new consultation." });
    }

    if (session.isComplete) {
      return res.status(400).json({ error: "This consultation has already been completed." });
    }

    // Add user's message to conversation history
    session.conversationHistory.push({
      role: "user",
      parts: [{ text: message }]
    });

    // Increment message counter
    session.messageCount++;
    console.log(`[Session ${sessionId}] Message count: ${session.messageCount}`);

    // Check if we need to force a recommendation (safety limit)
    let promptAddition = "";
    if (session.messageCount >= 10 && !session.isComplete) {
      console.log(`[Session ${sessionId}] HARD LIMIT TRIGGERED (10 messages) - Forcing recommendation`);
      promptAddition = "\n\nIMPORTANT: This conversation has gone on for quite a while. You MUST provide your final recommendation NOW, even if you feel you need more information. Make your best recommendation based on what you know. Start your response with 'RECOMMENDATION:'";
    } else if (session.messageCount >= 7 && !session.isComplete) {
      console.log(`[Session ${sessionId}] SOFT REMINDER (7 messages) - Encouraging recommendation`);
      promptAddition = "\n\nNote: You've asked several questions. Consider whether you have enough information to make a recommendation. If you have the key details (vehicle type, age, coverage preference), please provide your recommendation.";
    }

    // Get AI response with retry logic
    const aiResponse = await callGeminiWithRetry(
      session.conversationHistory,
      session.systemPrompt + promptAddition
    );

    // Add AI's response to conversation history
    session.conversationHistory.push({
      role: "model",
      parts: [{ text: aiResponse }]
    });

    // Check if consultation is complete (Tina gave a recommendation)
    const isComplete = aiResponse.includes("RECOMMENDATION:");
    session.isComplete = isComplete;

    // Remove the marker from the response if present
    const cleanResponse = aiResponse.replace("RECOMMENDATION:", "").trim();

    res.json({
      message: cleanResponse,
      isComplete: isComplete
    });

  } catch (error) {
    console.error("Error processing message:", error);
    res.status(500).json({ error: error.message || "Failed to process message" });
  }
});

// Get insurance consultation session info (optional - for debugging)
app.get("/api/insurance/session/:sessionId", (req, res) => {
  const { sessionId } = req.params;
  const session = insuranceSessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  res.json({
    isComplete: session.isComplete,
    messageCount: session.conversationHistory.length
  });
});

const PORT = process.env.PORT || 4000;
const server = app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\nError: Port ${PORT} is already in use!`);
    console.error(`Please close the other process or use a different port.`);
    console.error(`\nTo find what's using port ${PORT}, run:`);
    console.error(`  lsof -i :${PORT}`);
    console.error(`\nTo kill that process, run:`);
    console.error(`  kill <PID>\n`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
    process.exit(1);
  }
});

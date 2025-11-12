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

// Store interview sessions in memory (for demo purposes)
const interviewSessions = new Map();

// Helper function to call Gemini API
async function callGeminiAPI(conversationHistory, systemPrompt) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "your_api_key_here") {
    throw new Error("GEMINI_API_KEY not configured. Please add your API key to the .env file.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  // Use proper system_instruction field (official Gemini API method)
  const requestBody = {
    system_instruction: {
      parts: [{ text: systemPrompt }]
    },
    contents: conversationHistory,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 500
    }
  };

  try {
    const response = await axios.post(url, requestBody, {
      headers: { "Content-Type": "application/json" }
    });

    if (response.data.candidates && response.data.candidates[0]) {
      return response.data.candidates[0].content.parts[0].text;
    } else {
      throw new Error("Invalid response from Gemini API");
    }
  } catch (error) {
    console.error("Gemini API Error:", error.response?.data || error.message);
    throw new Error("Failed to get response from AI");
  }
}

// Root endpoint
app.get("/", (_req, res) => res.send("Backend running"));

// Start a new interview session
app.post("/api/interview/start", async (req, res) => {
  try {
    const { jobTitle } = req.body;

    if (!jobTitle || jobTitle.trim() === "") {
      return res.status(400).json({ error: "Job title is required" });
    }

    // Generate a session ID
    const sessionId = Date.now().toString() + Math.random().toString(36).substring(2, 9);

    // Create system prompt for the interviewer
    const systemPrompt = `You are a professional job interviewer conducting an interview for the position of "${jobTitle}".

Your responsibilities:
1. Ask relevant, thoughtful questions appropriate for a ${jobTitle} position
2. Generate follow-up questions dynamically based on the candidate's previous answers
3. Ask exactly 6 different questions total throughout the interview (no more, no less)
4. Cover different aspects: technical skills, experience, problem-solving, teamwork, and career goals
5. Keep questions professional and realistic
6. Ask ONE question at a time and wait for the candidate's response
7. After exactly 6 questions and responses, conclude the interview with feedback

CRITICAL RULES:
- The interview has already started with "Tell me about yourself" - DO NOT repeat this question
- Each response from you should be a NEW follow-up question based on what the candidate just said
- Listen carefully to their answers and ask deeper, related questions
- Do not number your questions
- Keep your responses concise and professional
- After the candidate answers 6 questions total (including "Tell me about yourself"), you MUST provide constructive feedback and conclude the interview`;

    // Initialize conversation history
    const conversationHistory = [];

    // Get the first question
    const firstQuestion = "Tell me about yourself.";

    // Store the session
    interviewSessions.set(sessionId, {
      jobTitle,
      systemPrompt,
      conversationHistory,
      questionCount: 1,
      isComplete: false
    });

    res.json({
      sessionId,
      message: firstQuestion,
      questionCount: 1
    });

  } catch (error) {
    console.error("Error starting interview:", error);
    res.status(500).json({ error: error.message || "Failed to start interview" });
  }
});

// Send a message and get AI response
app.post("/api/interview/message", async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: "Session ID and message are required" });
    }

    // Get the session
    const session = interviewSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Interview session not found. Please start a new interview." });
    }

    if (session.isComplete) {
      return res.status(400).json({ error: "This interview has already been completed." });
    }

    // Add user's message to conversation history
    session.conversationHistory.push({
      role: "user",
      parts: [{ text: message }]
    });

    // Check if we should end the interview (after 6+ questions)
    let promptAddition = "";
    if (session.questionCount >= 6) {
      promptAddition = "\n\nNote: You have asked about 6 questions now. After this response, you should conclude the interview by:\n1. Thanking the candidate\n2. Providing constructive feedback on their answers\n3. Suggesting areas for improvement\n4. Wishing them luck\n\nStart your response with 'INTERVIEW_COMPLETE:' if you are ending the interview.";
    }

    // Get AI response
    const aiResponse = await callGeminiAPI(
      session.conversationHistory,
      session.systemPrompt + promptAddition
    );

    // Add AI's response to conversation history
    session.conversationHistory.push({
      role: "model",
      parts: [{ text: aiResponse }]
    });

    // Only increment counter if AI is asking a question (not giving final feedback)
    if (!aiResponse.includes("INTERVIEW_COMPLETE:")) {
      session.questionCount++;
    }

    // Check if interview is complete
    const isComplete = aiResponse.includes("INTERVIEW_COMPLETE:") || session.questionCount > 8;
    session.isComplete = isComplete;

    // Remove the marker from the response if present
    const cleanResponse = aiResponse.replace("INTERVIEW_COMPLETE:", "").trim();

    res.json({
      message: cleanResponse,
      questionCount: session.questionCount,
      isComplete: isComplete
    });

  } catch (error) {
    console.error("Error processing message:", error);
    res.status(500).json({ error: error.message || "Failed to process message" });
  }
});

// Get interview session info (optional - for debugging)
app.get("/api/interview/session/:sessionId", (req, res) => {
  const { sessionId } = req.params;
  const session = interviewSessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  res.json({
    jobTitle: session.jobTitle,
    questionCount: session.questionCount,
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

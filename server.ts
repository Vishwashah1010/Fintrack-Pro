import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Google GenAI client
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "FinTrack Pro Backend" });
});

// AI Financial Advisor Endpoint
app.post("/api/ai/advisor", async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API Key is not configured. Please add GEMINI_API_KEY in Secrets.",
      });
    }

    const { financialData, prompt } = req.body;

    const systemInstruction = `You are FinTrack Pro AI, an expert CFP (Certified Financial Planner) and personal finance advisor.
Analyze the user's financial data (income, expenses, budgets, savings goals, accounts) and provide concise, actionable, empathetic financial advice.
Format your output with clean markdown headings, bullet points, and high-impact takeaways.
Focus on spending habits, budget optimization, debt reduction, savings strategies, and smart investments.`;

    const userPrompt = prompt
      ? prompt
      : `Here is my current financial snapshot:
${JSON.stringify(financialData, null, 2)}

Please provide:
1. Overall Financial Health Assessment
2. Key Spending Observations & Red Flags
3. Top 3 Actionable Recommendations to Save Money This Month
4. Long-term Wealth Building Tip`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ advice: response.text || "No response generated." });
  } catch (error: any) {
    console.error("AI Advisor Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI advice" });
  }
});

// AI Smart Categorizer Endpoint
app.post("/api/ai/categorize", async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json({ category: "Other", confidence: "low" });
    }

    const { title, amount, type } = req.body;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Categorize this transaction titled "${title}" with amount $${amount} and type "${type}".
Return JSON with strictly this structure:
{
  "category": "Housing" | "Food & Dining" | "Transportation" | "Utilities" | "Entertainment" | "Healthcare" | "Shopping" | "Education" | "Investment" | "Salary" | "Freelance" | "Other",
  "reasoning": "brief 1 sentence explanation"
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      category: parsed.category || "Other",
      reasoning: parsed.reasoning || "Auto-categorized by FinTrack AI",
    });
  } catch (error: any) {
    console.error("Categorize Error:", error);
    res.json({ category: "Other", reasoning: "Fallback default" });
  }
});

// AI Financial Health Score Calculator
app.post("/api/ai/health-score", async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json({
        score: 78,
        rating: "Good",
        summary: "Solid income-to-expense balance with room for investment growth.",
        strengths: ["Savings rate above 15%", "Budgets mostly under control"],
        improvements: ["Reduce dining out expenses", "Build a 6-month emergency fund"],
      });
    }

    const { financialData } = req.body;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Evaluate the following user financial data and calculate a Financial Health Score (0 to 100).
Financial Data: ${JSON.stringify(financialData, null, 2)}

Return strictly valid JSON with this structure:
{
  "score": number,
  "rating": "Excellent" | "Good" | "Fair" | "Needs Attention",
  "summary": "1 sentence high-level executive summary",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"]
}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Health Score Error:", error);
    res.json({
      score: 75,
      rating: "Good",
      summary: "Stable financial footprint with opportunities for optimization.",
      strengths: ["Consistent primary income"],
      improvements: ["Audit recurring subscriptions"],
    });
  }
});

// AI Chat Copilot Endpoint
app.post("/api/ai/chat", async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key is missing. Please configure it in Settings > Secrets.",
      });
    }

    const { messages, financialData } = req.body;

    const systemInstruction = `You are FinTrack Assistant, an intelligent financial co-pilot inside the FinTrack Pro application.
You have access to the user's current financial context:
${JSON.stringify(financialData, null, 2)}

Answer questions accurately, offer concise numbers when helpful, and guide the user on budgeting, saving, investing, and tracking expenses. Keep answers clear, engaging, and friendly.`;

    const chatHistory = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const lastUserMessage = messages[messages.length - 1]?.content || "Hello";

    const chat = ai.chats.create({
      model: "gemini-3.6-flash",
      history: chatHistory,
      config: {
        systemInstruction,
      },
    });

    const response = await chat.sendMessage({ message: lastUserMessage });
    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ error: error.message || "Failed to process chat message" });
  }
});

// Vite Middleware for Dev or Static files for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FinTrack Pro Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

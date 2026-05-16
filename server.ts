import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY as string,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API routes
  app.post("/api/ai/analyze-spending", async (req, res) => {
    try {
      const { transactions, userGoals, riskTolerance } = req.body;
      
      const prompt = `
        Analyze the following financial data and provide personalized insights.
        Transactions: ${JSON.stringify(transactions)}
        User Goals: ${JSON.stringify(userGoals)}
        Risk Tolerance: ${riskTolerance}

        Provide a response in JSON format matching the schema:
        {
          "summary": "String analysis of spending",
          "recommendations": ["Array of strings"],
          "predictions": ["Array of strings"],
          "tips": ["Array of strings"]
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
              predictions: { type: Type.ARRAY, items: { type: Type.STRING } },
              tips: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["summary", "recommendations", "predictions", "tips"]
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ error: "Failed to analyze spending" });
    }
  });

  app.post("/api/ai/risk-assessment", async (req, res) => {
    try {
      const { surveyAnswers } = req.body;
      
      const prompt = `
        Assess the investment risk tolerance based on these answers: ${JSON.stringify(surveyAnswers)}.
        Respond with either "low", "medium", or "high" and 3 personalized investment strategies.
        JSON format: { "tolerance": "low|medium|high", "strategies": ["..."] }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tolerance: { type: Type.STRING, enum: ["low", "medium", "high"] },
              strategies: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["tolerance", "strategies"]
          }
        }
      });

      res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Risk Assessment Error:", error);
      res.status(500).json({ error: "Failed to assess risk" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

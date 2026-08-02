import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Health Check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "Maliasili Kenya Mineral Intelligence API" });
  });

  // Gemini AI Assistant Endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
      }

      const ai = new GoogleGenAI({ apiKey });

      const systemInstruction = `You are "Maliasili AI", the official Kenya Mineral & Gemstone Intelligence assistant.
You possess expert knowledge on:
- Kenya's Mining Act 2016 and updated Mining Regulations.
- Major mineral deposits in Kenya (Gold in Migori/Kakamega, Rubies/Sapphires/Tsavorite in Taita Taveta, Titanium in Kilifi/Kwale, Limestone in Kajiado/Mombasa, Coal/Graphite in Kitui, Fluorspar in Kerio Valley, Oil in Turkana).
- Gemstone valuation, grading, and trading standards.
- Licensing compliance: Mineral Dealer's License, Export Permits, NEMA Environmental Impact Assessment (EIA) clearance, Artisanal Mining Committees.
- Royalties, export customs, and Kimberley Process / regional trade routes.

Provide clear, professional, concise, and helpful advice. Structure your answers with bullet points and bold key terms where appropriate.`;

      const contents = [];
      if (Array.isArray(history) && history.length > 0) {
        for (const item of history) {
          contents.push({
            role: item.role === "user" ? "user" : "model",
            parts: [{ text: item.content }],
          });
        }
      }
      contents.push({
        role: "user",
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      const reply = response.text || "I'm sorry, I couldn't generate a response at this moment.";
      return res.json({ reply });
    } catch (error: any) {
      console.error("Error in /api/chat:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Vite Middleware in Development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Maliasili Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

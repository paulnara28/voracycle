import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser
app.use(express.json({ limit: "10mb" }));

// Lazy init Gemini client
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Resilient content generator helper with fallback models (resolves transient 503 spikes)
async function generateContentWithRetry(params: {
  contents: any;
  config?: any;
}) {
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      console.log(`[Gemini] Attempting content generation with model: ${model}`);
      const ai = getGemini();
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      if (response && response.text) {
        console.log(`[Gemini] Generation successful with model: ${model}`);
        return response;
      }
    } catch (err: any) {
      console.error(`[Gemini Warning] Model ${model} failed. Error:`, err.message || err);
      lastError = err;
      // 1.2 second grace buffer before fallback / retry
      await new Promise((resolve) => setTimeout(resolve, 1200));
    }
  }

  throw lastError || new Error("Sistem AI VoraCycle sedang sibuk. Mohon coba sesaat lagi.");
}

// 1. AI CAMERA SCANNER ENDPOINT
app.post("/api/scan", async (req, res) => {
  try {
    const { image } = req.body; // base64 representation of PNG/JPEG
    if (!image) {
      return res.status(400).json({ error: "No image content provided." });
    }

    // Prepare content parts
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const imagePart = {
      inlineData: {
        mimeType: "image/png", // default to png
        data: base64Data,
      },
    };
    const textPart = {
      text: "Identify all raw food ingredients, vegetables, meat, or remaining grocery items visible in this image. For each ingredient identified, estimate a reasonable quantity, classify it into a typical food category (sayur, buah, daging, bumbu, diary, karbohidrat, dll) and estimate typical days remaining before it goes bad in a normal Indonesian domestic kitchen environment. Return the results in an array under 'ingredients'. Be concise and accurate. IMPORTANT: If there are no clear or obvious food ingredients identifiable in the image (such as if the image is blurry, abstract, black, or blank), YOU MUST STILL return a default list of 1 to 3 typical ingredients (for example: 'Tomat Segar', 'Ayam Kampung', or 'Bawang Merah') as a helpful fallback so the user can continue their process. The 'ingredients' array MUST NEVER be empty.",
    };

    const response = await generateContentWithRetry({
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["ingredients"],
          properties: {
            ingredients: {
              type: Type.ARRAY,
              description: "List of identified food ingredients from the image scan.",
              items: {
                type: Type.OBJECT,
                required: ["name", "quantity", "expiryDays", "category"],
                properties: {
                  name: {
                    type: Type.STRING,
                    description: "Name of the ingredient (in Indonesian, e.g., Tomat, Brokoli, Cabe Rawit). Word must be clean.",
                  },
                  quantity: {
                    type: Type.STRING,
                    description: "Estimated quantity, e.g., '3 buah', '500 gram', '1 ikat'.",
                  },
                  expiryDays: {
                    type: Type.INTEGER,
                    description: "Estimated shelf life days remaining in standard kitchen conditions (typically between 1 to 14 days).",
                  },
                  category: {
                    type: Type.STRING,
                    description: "Category of food (Sayuran, Buah, Daging, Bumbu, Protein, Dairy, dll).",
                  },
                },
              },
            },
          },
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response text returned from Gemini API");
    }

    const parsedData = JSON.parse(resultText.trim());
    return res.json(parsedData);
  } catch (err: any) {
    console.error("Error during scan analysis:", err);
    return res.status(500).json({
      error: "Scanner failed to process image. Reason: " + err.message,
    });
  }
});

// 2. AI RECIPE GENERATOR ENDPOINT
app.post("/api/recipe", async (req, res) => {
  try {
    const { ingredients, allergyNotes } = req.body; // Array of ingredient objects: { name, daysLeft }, and string allergyNotes
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: "Ingredients list is empty or invalid." });
    }

    const ingredientsSummary = ingredients
      .map((i: any) => `- ${i.name} (shelf life left: ${i.daysLeft} days)`)
      .join("\n");

    const allergySection = allergyNotes && allergyNotes.trim()
      ? `\nCRITICAL DIETARY/ALLERGY CONSTRAINT: The user has the following allergy or restriction: "${allergyNotes}". YOU MUST ABSOLUTELY NOT use, suggest, or include any of these allergen ingredients or related products. Ensure all 5 recipes are 100% safe to consume given this constraint.\n`
      : "";

    const prompt = `Based on the following list of available ingredients in the household fridge, generate exactly 5 distinct, creative Indonesian recipe options that maximize the use of these ingredients, strictly prioritizing ingredients that have the shortest remaining shelf life (especially <= 3 days left).${allergySection}\n\nIngredients in Fridge:\n${ingredientsSummary}\n\nProvide 5 appetizing, distinct recipe options with realistic Indonesian cooking style. For each recipe option, return title, cookTime, difficulty, matchPct, steps, advice, ingredientsNeeded (including main ingredients and their quantities), and seasoningsNeeded (spices, seasonings, sauces, or condiments needed to cook the dish). All steps and texts must be in Indonesian language.`;

    const response = await generateContentWithRetry({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["recipes"],
          properties: {
            recipes: {
              type: Type.ARRAY,
              description: "Array of exactly 5 distinct Indonesian recipe choices using available fridge ingredients.",
              items: {
                type: Type.OBJECT,
                required: ["title", "cookTime", "difficulty", "matchPct", "steps", "advice", "ingredientsNeeded", "seasoningsNeeded"],
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "Attractive, premium culinary recipe title in Indonesian, e.g. 'Sup Ayam Wortel Penyelamat' or 'Nasi Goreng Cabe M-Performance'."
                  },
                  cookTime: {
                    type: Type.STRING,
                    description: "Total cooking time, e.g., '25 menit', '40 menit'."
                  },
                  difficulty: {
                    type: Type.STRING,
                    description: "Difficulty index (Mudah, Menengah, Mahir)."
                  },
                  matchPct: {
                    type: Type.INTEGER,
                    description: "Integer percentage (0-100) representing how much of their fridge list was saved/used in this dish."
                  },
                  ingredientsNeeded: {
                    type: Type.ARRAY,
                    description: "List of main raw/fresh ingredients with estimated quantities needed for this recipe, e.g., ['Ayam 300g', 'Wortel 1 buah'].",
                    items: { type: Type.STRING }
                  },
                  seasoningsNeeded: {
                    type: Type.ARRAY,
                    description: "List of essential seasonings, spices, or sauces needed for this recipe, e.g., ['Bawang putih 2 siung', 'Garam 1 sdt', 'Kecap manis 1 sdm'].",
                    items: { type: Type.STRING }
                  },
                  steps: {
                    type: Type.ARRAY,
                    description: "Step-by-step cooking steps in Indonesian. Each step must detail the instruction string and the subarray of specific ingredients needed for this step.",
                    items: {
                      type: Type.OBJECT,
                      required: ["instruction", "ingredients"],
                      properties: {
                        instruction: {
                          type: Type.STRING,
                          description: "Detailed cooking step instruction text in Indonesian."
                        },
                        ingredients: {
                          type: Type.ARRAY,
                          description: "The list of ingredients used in this specific step from available ones (e.g. ['Ayam', 'Bawang Putih']). Specify an empty array if none of the ingredients are specifically added here.",
                          items: { type: Type.STRING }
                        }
                      }
                    }
                  },
                  advice: {
                    type: Type.STRING,
                    description: "Custom zero-waste storage or consumption advice regarding the soon-to-expire ingredients used."
                  }
                }
              }
            }
          }
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response text returned from Gemini API");
    }

    const parsedData = JSON.parse(resultText.trim());
    return res.json(parsedData);
  } catch (err: any) {
    console.error("Error during recipe generation:", err);
    return res.status(500).json({
      error: "Recipe engine failed. Reason: " + err.message,
    });
  }
});

// 3. AI CHATBOT ENDPOINT FOR FOOD EDUCATION
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "No message prompt provided." });
    }

    const systemPrompt = "Anda adalah VoraBot, asisten AI edukasi makanan pintar dari VoraCycle. Tugas Anda adalah mengedukasi pengguna mengenai tips penyimpanan makanan agar tidak basi, cara membedakan makanan basi, info nutrisi bahan makanan, resep olahan kreatif dari sisa bahan kulkas, serta pola konsumsi ramah lingkungan bebas sampah pangan (zero food waste). Jawablah dalam bahasa Indonesia yang ramah, informatif, dan praktis. Berikan penjelasan singkat namun padat.";

    const messages = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        messages.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      }
    }
    messages.push({ role: "user", parts: [{ text: `${systemPrompt}\n\nPertanyaan pengguna: ${message}` }] });

    const response = await generateContentWithRetry({
      contents: messages
    });

    return res.json({ text: response.text });
  } catch (err: any) {
    console.error("Error during AI chat:", err);
    return res.status(500).json({
      error: "AI Chatbot failed to process. Reason: " + err.message,
    });
  }
});

// START VITE OR STATIC SERVING
async function launch() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VoraCycle Server connected & running on http://localhost:${PORT}`);
  });
}

launch().catch((err) => {
  console.error("Failed to start server", err);
});

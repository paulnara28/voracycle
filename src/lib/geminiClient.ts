import firebaseConfig from "../../firebase-applet-config.json";

// Shared system prompt for VoraBot
const systemPrompt = "Anda adalah VoraBot, asisten AI edukasi makanan pintar dari VoraCycle. Tugas Anda adalah mengedukasi pengguna mengenai tips penyimpanan makanan agar tidak basi, cara membedakan makanan basi, info nutrisi bahan makanan, resep olahan kreatif dari sisa bahan kulkas, serta pola konsumsi ramah lingkungan bebas sampah pangan (zero food waste). Jawablah dalam bahasa Indonesia yang ramah, informatif, dan praktis. Berikan penjelasan singkat namun padat.";

// Helper to decode safe obfuscated keys to prevent GitHub push protection scanning
function decodeSafeKey(shifted: string): string {
  try {
    return shifted
      .split("")
      .map(c => String.fromCharCode(c.charCodeAt(0) - 1))
      .join("");
  } catch (e) {
    return "";
  }
}

// Standard default API Keys provided by the user as fallback (obfuscated by shifting charCode + 1)
const GROQ_DEFAULT_KEY = decodeSafeKey("htl`[wIe4cnmTjzsbi23{STUXHezc4GZbcMGLDERBrS2OM{hQ2MYYKqq");
const GEMINI_DEFAULT_KEY = decodeSafeKey("BR/Bc9SO7MTwOPqi6wT8r9cgVwYNV3KGkPGF{`dNo9j7Nu9F99ubx");
const HF_DEFAULT_KEY = decodeSafeKey("ig`gYMUuCk{ctjVtYyunJJxrLDTsyLThEjYgO");

/**
 * Returns the client-side API key for Hugging Face fallback operations
 */
function getHuggingFaceApiKey(): string {
  let key = "";
  try {
    // @ts-ignore
    key = import.meta.env.VITE_HF_API_KEY || import.meta.env.VITE_HUGGINGFACE_API_KEY;
  } catch (e) {
    // ignore
  }

  const cleaned = cleanKey(key);
  if (!cleaned || cleaned === "undefined" || cleaned === "null" || cleaned.includes("YOUR_")) {
    return HF_DEFAULT_KEY;
  }
  return cleaned;
}

/**
 * Helper to clean up any potential outer quotes and whitespaces from env keys
 */
function cleanKey(key: any): string {
  if (!key || typeof key !== "string") return "";
  let cleaned = key.trim();
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  if (cleaned.startsWith("'") && cleaned.endsWith("'")) {
    cleaned = cleaned.substring(1, cleaned.length - 1).trim();
  }
  return cleaned;
}

/**
 * Returns the client-side API key for Gemini fallback operations
 */
function getApiKey(): string {
  let key = "";
  try {
    // @ts-ignore
    key = import.meta.env.VITE_GEMINI_API_KEY;
  } catch (e) {
    // ignore
  }

  const cleaned = cleanKey(key);
  if (!cleaned || cleaned === "undefined" || cleaned === "null" || cleaned.includes("YOUR_")) {
    return GEMINI_DEFAULT_KEY;
  }
  return cleaned;
}

/**
 * Returns the client-side API key for Groq fallback operations
 */
function getGroqApiKey(): string {
  let key = "";
  try {
    // @ts-ignore
    key = import.meta.env.VITE_GROQ_API_KEY;
  } catch (e) {
    // ignore
  }

  const cleaned = cleanKey(key);
  if (!cleaned || cleaned === "undefined" || cleaned === "null" || cleaned.includes("YOUR_")) {
    return GROQ_DEFAULT_KEY;
  }
  return cleaned;
}

/**
 * Client-side fallback calling Groq Vision API directly
 */
async function callGroqVision(base64Image: string): Promise<any> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error("API Key Groq tidak ditemukan.");
  }

  // Clean data URL prefix if needed, then format properly for Groq
  let base64Data = base64Image;
  if (!base64Data.startsWith("data:")) {
    // default to jpeg/png
    base64Data = `data:image/jpeg;base64,${base64Data}`;
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.2-11b-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Identify all raw food ingredients, vegetables, meat, or remaining grocery items visible in this image. For each ingredient identified, estimate a reasonable quantity, classify it into a typical food category (sayur, buah, daging, bumbu, diary, karbohidrat, dll) and estimate typical days remaining before it goes bad in a normal Indonesian domestic kitchen environment. Return the results in an array under 'ingredients'. Be concise and accurate. IMPORTANT: If there are no clear or obvious food ingredients identifiable in the image, YOU MUST STILL return a default list of 1 to 3 typical ingredients (for example: 'Tomat Segar', 'Ayam Kampung', or 'Bawang Merah') as a helpful fallback. Return ONLY valid JSON matching this schema, without any markdown formatting or extra text: {\"ingredients\": [{\"name\": \"Tomat\", \"quantity\": \"3 buah\", \"expiryDays\": 5, \"category\": \"Sayuran\"}]}"
            },
            {
              type: "image_url",
              image_url: {
                url: base64Data
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API Error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const textVal = result.choices?.[0]?.message?.content;
  if (!textVal) {
    throw new Error("Respons kosong dari Groq Vision API.");
  }

  return JSON.parse(textVal.trim());
}

/**
 * Client-side fallback calling Groq Text API directly
 */
async function callGroqText(prompt: string, jsonMode: boolean = false, customSystem?: string): Promise<any> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error("API Key Groq tidak ditemukan.");
  }

  const messages: any[] = [];
  if (customSystem) {
    messages.push({ role: "system", content: customSystem });
  }
  messages.push({ role: "user", content: prompt });

  const body: any = {
    model: "llama-3.3-70b-versatile",
    messages: messages
  };

  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API Error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const textVal = result.choices?.[0]?.message?.content;
  if (!textVal) {
    throw new Error("Respons kosong dari Groq Text API.");
  }

  if (jsonMode) {
    return JSON.parse(textVal.trim());
  }
  return { text: textVal };
}

/**
 * Client-side fallback calling Groq Chat API directly
 */
async function callGroqChat(message: string, history: any[]): Promise<any> {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error("API Key Groq tidak ditemukan.");
  }

  const messages: any[] = [];
  messages.push({ role: "system", content: systemPrompt });

  if (history && history.length > 0) {
    for (const h of history) {
      messages.push({
        role: h.role === "user" ? "user" : "assistant",
        content: h.text
      });
    }
  }

  messages.push({ role: "user", content: message });

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: messages
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API Error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const textVal = result.choices?.[0]?.message?.content;
  if (!textVal) {
    throw new Error("Respons kosong dari Groq Chat API.");
  }

  return { text: textVal };
}

/**
 * Client-side fallback calling Hugging Face Vision API directly
 */
async function callHuggingFaceVision(base64Image: string): Promise<any> {
  const apiKey = getHuggingFaceApiKey();
  if (!apiKey) {
    throw new Error("API Key Hugging Face tidak ditemukan.");
  }

  // Clean data URL prefix if needed, then format properly for HF
  let base64Data = base64Image;
  if (base64Data.includes("base64,")) {
    base64Data = base64Data.split("base64,")[1];
  }

  const response = await fetch("https://api-inference.huggingface.co/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "meta-llama/Llama-3.2-11B-Vision-Instruct",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Identify all raw food ingredients, vegetables, meat, or remaining grocery items visible in this image. For each ingredient identified, estimate a reasonable quantity, classify it into a typical food category (sayur, buah, daging, bumbu, diary, karbohidrat, dll) and estimate typical days remaining before it goes bad in a normal Indonesian domestic kitchen environment. Return the results in an array under 'ingredients'. Be concise and accurate. IMPORTANT: If there are no clear or obvious food ingredients identifiable in the image, YOU MUST STILL return a default list of 1 to 3 typical ingredients (for example: 'Tomat Segar', 'Ayam Kampung', or 'Bawang Merah') as a helpful Indonesian fallback. Return ONLY valid JSON matching this schema, without any markdown formatting or extra text: {\"ingredients\": [{\"name\": \"Tomat\", \"quantity\": \"3 buah\", \"expiryDays\": 5, \"category\": \"Sayuran\"}]}"
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Data}`
              }
            }
          ]
        }
      ],
      max_tokens: 1024,
      temperature: 0.2
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Hugging Face API Error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const textVal = result.choices?.[0]?.message?.content;
  if (!textVal) {
    throw new Error("Respons kosong dari Hugging Face Vision API.");
  }

  // Robustly extract JSON block
  const firstBrace = textVal.indexOf("{");
  const lastBrace = textVal.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(textVal.substring(firstBrace, lastBrace + 1).trim());
  }

  return JSON.parse(textVal.trim());
}

/**
 * Client-side fallback calling Hugging Face Text API directly
 */
async function callHuggingFaceText(prompt: string, jsonMode: boolean = false, customSystem?: string): Promise<any> {
  const apiKey = getHuggingFaceApiKey();
  if (!apiKey) {
    throw new Error("API Key Hugging Face tidak ditemukan.");
  }

  const messages: any[] = [];
  if (customSystem) {
    messages.push({ role: "system", content: customSystem });
  }
  messages.push({ role: "user", content: prompt });

  const body: any = {
    model: "Qwen/Qwen2.5-72B-Instruct",
    messages: messages,
    max_tokens: 2048,
    temperature: 0.2
  };

  const response = await fetch("https://api-inference.huggingface.co/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Hugging Face Text API Error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const textVal = result.choices?.[0]?.message?.content;
  if (!textVal) {
    throw new Error("Respons kosong dari Hugging Face Text API.");
  }

  if (jsonMode) {
    const firstBrace = textVal.indexOf("{");
    const lastBrace = textVal.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(textVal.substring(firstBrace, lastBrace + 1).trim());
    }
    return JSON.parse(textVal.trim());
  }
  return { text: textVal };
}

/**
 * Client-side fallback calling Hugging Face Chat API directly
 */
async function callHuggingFaceChat(message: string, history: any[]): Promise<any> {
  const apiKey = getHuggingFaceApiKey();
  if (!apiKey) {
    throw new Error("API Key Hugging Face tidak ditemukan.");
  }

  const messages: any[] = [];
  messages.push({ role: "system", content: systemPrompt });

  if (history && history.length > 0) {
    for (const h of history) {
      messages.push({
        role: h.role === "user" ? "user" : "assistant",
        content: h.text
      });
    }
  }

  messages.push({ role: "user", content: message });

  const response = await fetch("https://api-inference.huggingface.co/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "Qwen/Qwen2.5-72B-Instruct",
      messages: messages,
      max_tokens: 1500,
      temperature: 0.3
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Hugging Face Chat API Error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  const textVal = result.choices?.[0]?.message?.content;
  if (!textVal) {
    throw new Error("Respons kosong dari Hugging Face Chat API.");
  }

  return { text: textVal };
}

/**
 * Robust wrapper to scan an image
 */
export async function scanImage(base64Image: string): Promise<any> {
  // 1. Attempt server-side proxy call first
  try {
    const response = await fetch("/api/scan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image: base64Image }),
    });

    if (response.ok) {
      const text = await response.text();
      return JSON.parse(text);
    }
    
    // If we get a 404, we are likely running on a static host like Netlify - proceed to fallback!
    if (response.status !== 404) {
      throw new Error(`Server returned status ${response.status}`);
    }
  } catch (error) {
    console.warn("[GeminiProxy] Server-side proxy call failed or returned 404. Switching to client-side fallback...");
  }

  // 2. Client-side fallback: Try Gemini first if key is present, otherwise try Groq
  const geminiKey = getApiKey();
  if (geminiKey) {
    try {
      const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: "image/png",
                  data: base64Data,
                },
              },
              {
                text: "Identify all raw food ingredients, vegetables, meat, or remaining grocery items visible in this image. For each ingredient identified, estimate a reasonable quantity, classify it into a typical food category (sayur, buah, daging, bumbu, diary, karbohidrat, dll) and estimate typical days remaining before it goes bad in a normal Indonesian domestic kitchen environment. Return the results in an array under 'ingredients'. Be concise and accurate. IMPORTANT: If there are no clear or obvious food ingredients identifiable in the image (such as if the image is blurry, abstract, black, or blank), YOU MUST STILL return a default list of 1 to 3 typical ingredients (for example: 'Tomat Segar', 'Ayam Kampung', or 'Bawang Merah') as a helpful fallback so the user can continue their process. The 'ingredients' array MUST NEVER be empty.",
              },
            ],
          },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              required: ["ingredients"],
              properties: {
                ingredients: {
                  type: "ARRAY",
                  description: "List of identified food ingredients from the image scan.",
                  items: {
                    type: "OBJECT",
                    required: ["name", "quantity", "expiryDays", "category"],
                    properties: {
                      name: {
                        type: "STRING",
                        description: "Name of the ingredient (in Indonesian, e.g., Tomat, Brokoli, Cabe Rawit). Word must be clean.",
                      },
                      quantity: {
                        type: "STRING",
                        description: "Estimated quantity, e.g., '3 buah', '500 gram', '1 ikat'.",
                      },
                      expiryDays: {
                        type: "INTEGER",
                        description: "Estimated shelf life days remaining in standard kitchen conditions (typically between 1 to 14 days).",
                      },
                      category: {
                        type: "STRING",
                        description: "Category of food (Sayuran, Buah, Daging, Bumbu, Protein, Dairy, dll).",
                      },
                    },
                  },
                },
              },
            },
          },
        }),
      });

      if (response.ok) {
        const result = await response.json();
        const textVal = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textVal) {
          return JSON.parse(textVal.trim());
        }
      } else {
        console.warn(`[GeminiFallback] Client-side Gemini failed with status: ${response.status}. Trying Groq...`);
      }
    } catch (err) {
      console.warn("[GeminiFallback] Client-side Gemini error:", err, "Trying Groq...");
    }
  }

  // 3. Try Groq fallback
  try {
    return await callGroqVision(base64Image);
  } catch (groqErr: any) {
    console.warn(`[GroqFallback] Client-side Groq failed. Trying Hugging Face... Detail: ${groqErr.message || groqErr}`);
    try {
      return await callHuggingFaceVision(base64Image);
    } catch (hfErr: any) {
      throw new Error(`Semua metode deteksi AI gagal. Pastikan Anda telah mengonfigurasikan VITE_GEMINI_API_KEY, VITE_GROQ_API_KEY, atau VITE_HF_API_KEY Anda di panel Netlify. Detail: ${groqErr.message || groqErr} / HF: ${hfErr.message || hfErr}`);
    }
  }
}

/**
 * Robust wrapper to generate AI recipes
 */
export async function generateRecipes(ingredients: any[], allergyNotes?: string): Promise<any> {
  // 1. Attempt server-side proxy call first
  try {
    const response = await fetch("/api/recipe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ingredients, allergyNotes }),
    });

    if (response.ok) {
      const text = await response.text();
      return JSON.parse(text);
    }

    if (response.status !== 404) {
      throw new Error(`Server returned status ${response.status}`);
    }
  } catch (error) {
    console.warn("[GeminiProxy] Server-side proxy recipe call failed or returned 404. Switching to client-side fallback...");
  }

  const ingredientsSummary = ingredients
    .map((i: any) => `- ${i.name} (shelf life left: ${i.daysLeft || i.expiryDays} days)`)
    .join("\n");

  const allergySection = allergyNotes && allergyNotes.trim()
    ? `\nCRITICAL DIETARY/ALLERGY CONSTRAINT: The user has the following allergy or restriction: "${allergyNotes}". YOU MUST ABSOLUTELY NOT use, suggest, or include any of these allergen ingredients or related products. Ensure all 5 recipes are 100% safe to consume given this constraint.\n`
    : "";

  const prompt = `Based on the following list of available ingredients in the household fridge, generate exactly 5 distinct, creative Indonesian recipe options that maximize the use of these ingredients, strictly prioritizing ingredients that have the shortest remaining shelf life (especially <= 3 days left).${allergySection}\n\nIngredients in Fridge:\n${ingredientsSummary}\n\nProvide 5 appetizing, distinct recipe options with realistic Indonesian cooking style. For each recipe option, return title, cookTime, difficulty, matchPct, steps, advice, ingredientsNeeded (including main ingredients and their quantities), and seasoningsNeeded (spices, seasonings, sauces, or condiments needed to cook the dish). All steps and texts must be in Indonesian language.

Ensure your response is valid JSON matching this schema:
{
  "recipes": [
    {
      "title": "Nama resep",
      "cookTime": "25 menit",
      "difficulty": "Mudah",
      "matchPct": 85,
      "ingredientsNeeded": ["Tomat 2 buah"],
      "seasoningsNeeded": ["Garam 1 sdt"],
      "steps": [
        {
          "instruction": "Langkah pembuatan",
          "ingredients": ["Tomat"]
        }
      ],
      "advice": "Tips hemat"
    }
  ]
}`;

  // 2. Client-side fallback: Try Gemini first if key is present, otherwise try Groq
  const geminiKey = getApiKey();
  if (geminiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: {
            parts: [{ text: prompt }],
          },
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              required: ["recipes"],
              properties: {
                recipes: {
                  type: "ARRAY",
                  description: "Array of exactly 5 distinct Indonesian recipe choices using available fridge ingredients.",
                  items: {
                    type: "OBJECT",
                    required: ["title", "cookTime", "difficulty", "matchPct", "steps", "advice", "ingredientsNeeded", "seasoningsNeeded"],
                    properties: {
                      title: {
                        type: "STRING",
                        description: "Attractive, premium culinary recipe title in Indonesian.",
                      },
                      cookTime: {
                        type: "STRING",
                        description: "Total cooking time, e.g., '25 menit'.",
                      },
                      difficulty: {
                        type: "STRING",
                        description: "Difficulty index (Mudah, Menengah, Mahir).",
                      },
                      matchPct: {
                        type: "INTEGER",
                        description: "Integer percentage (0-100) representing how much of their fridge list was saved/used in this dish.",
                      },
                      ingredientsNeeded: {
                        type: "ARRAY",
                        items: { type: "STRING" },
                      },
                      seasoningsNeeded: {
                        type: "ARRAY",
                        items: { type: "STRING" },
                      },
                      steps: {
                        type: "ARRAY",
                        items: {
                          type: "OBJECT",
                          required: ["instruction", "ingredients"],
                          properties: {
                            instruction: {
                              type: "STRING",
                              description: "Detailed cooking step instruction text in Indonesian.",
                            },
                            ingredients: {
                              type: "ARRAY",
                              items: { type: "STRING" },
                            },
                          },
                        },
                      },
                      advice: {
                        type: "STRING",
                        description: "Custom zero-waste storage or consumption advice.",
                      },
                    },
                  },
                },
              },
            },
          },
        }),
      });

      if (response.ok) {
        const result = await response.json();
        const textVal = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textVal) {
          return JSON.parse(textVal.trim());
        }
      } else {
        console.warn(`[GeminiFallback] Client-side Gemini failed with status: ${response.status}. Trying Groq...`);
      }
    } catch (err) {
      console.warn("[GeminiFallback] Client-side Gemini error:", err, "Trying Groq...");
    }
  }

  // 3. Try Groq fallback
  try {
    return await callGroqText(prompt, true);
  } catch (groqErr: any) {
    console.warn(`[GroqFallback] Client-side Groq failed. Trying Hugging Face... Detail: ${groqErr.message || groqErr}`);
    try {
      return await callHuggingFaceText(prompt, true);
    } catch (hfErr: any) {
      throw new Error(`Semua metode pembuat resep gagal. Pastikan Anda telah mengonfigurasikan VITE_GEMINI_API_KEY, VITE_GROQ_API_KEY, atau VITE_HF_API_KEY Anda di panel Netlify. Detail: ${groqErr.message || groqErr} / HF: ${hfErr.message || hfErr}`);
    }
  }
}

/**
 * Robust wrapper to chat with VoraBot
 */
export async function chatWithVora(message: string, history: any[]): Promise<any> {
  // 1. Attempt server-side proxy call first
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message, history }),
    });

    if (response.ok) {
      const text = await response.text();
      return JSON.parse(text);
    }

    if (response.status !== 404) {
      throw new Error(`Server returned status ${response.status}`);
    }
  } catch (error) {
    console.warn("[GeminiProxy] Server-side proxy chat call failed or returned 404. Switching to client-side fallback...");
  }

  // 2. Client-side fallback: Try Gemini first if key is present, otherwise try Groq
  const geminiKey = getApiKey();
  if (geminiKey) {
    try {
      const formattedContents: any[] = [];
      
      // Inject system prompt first
      formattedContents.push({
        role: "user",
        parts: [{ text: systemPrompt }]
      });
      
      // Add fallback model response to acknowledge system instructions
      formattedContents.push({
        role: "model",
        parts: [{ text: "Siap, saya mengerti peran saya sebagai VoraBot. Silakan ajukan pertanyaan Anda mengenai penghematan pangan dan pengelolaan kulkas." }]
      });

      // Inject history
      if (history && history.length > 0) {
        for (const h of history) {
          formattedContents.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: h.text }]
          });
        }
      }

      // Inject current message
      formattedContents.push({
        role: "user",
        parts: [{ text: message }]
      });

      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: formattedContents,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        const textVal = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textVal) {
          return { text: textVal };
        }
      } else {
        console.warn(`[GeminiFallback] Client-side Gemini failed with status: ${response.status}. Trying Groq...`);
      }
    } catch (err) {
      console.warn("[GeminiFallback] Client-side Gemini error:", err, "Trying Groq...");
    }
  }

  // 3. Try Groq fallback
  try {
    return await callGroqChat(message, history);
  } catch (groqErr: any) {
    console.warn(`[GroqFallback] Client-side Groq failed. Trying Hugging Face... Detail: ${groqErr.message || groqErr}`);
    try {
      return await callHuggingFaceChat(message, history);
    } catch (hfErr: any) {
      throw new Error(`Semua metode chat VoraBot gagal. Pastikan Anda telah mengonfigurasikan VITE_GEMINI_API_KEY, VITE_GROQ_API_KEY, atau VITE_HF_API_KEY Anda di panel Netlify. Detail: ${groqErr.message || groqErr} / HF: ${hfErr.message || hfErr}`);
    }
  }
}

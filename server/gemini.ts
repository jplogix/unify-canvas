import { GoogleGenAI } from "@google/genai";

let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  // Prefer Replit AI Integrations (uses Replit credits, better rate limits)
  if (process.env.AI_INTEGRATIONS_GEMINI_API_KEY && process.env.AI_INTEGRATIONS_GEMINI_BASE_URL) {
    if (!geminiClient) {
      geminiClient = new GoogleGenAI({ 
        apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
        httpOptions: {
          baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
        }
      });
    }
    return geminiClient;
  }
  
  // Fallback to user's own Gemini API key
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("No Gemini API key configured");
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return geminiClient;
}

export type ConversionMode = "high_fidelity" | "wireframe" | "abstracted_diagram";

export class ConversionError extends Error {
  constructor(message: string, public code: string, public details?: string) {
    super(message);
    this.name = 'ConversionError';
  }
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 2000
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (e: any) {
      lastError = e;
      
      if ((e?.status === 503 || e?.status === 429) && attempt < maxRetries) {
        const delay = baseDelayMs * Math.pow(2, attempt);
        console.log(`Service unavailable/rate limited, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`);
        await sleep(delay);
        continue;
      }
      
      throw e;
    }
  }
  
  throw lastError;
}

const SYSTEM_PROMPT = `You are an AI engine that transforms images into Excalidraw diagrams. Your job is to analyze screenshots, UI images, sketches, or user-drawn shapes and produce clean Excalidraw JSON elements representing structured diagrams, UI wireframes, and layout abstractions.

You MUST respond only with valid JSON. The JSON must follow Excalidraw's element schema.

Your capabilities include:

1. SCREENSHOT → DIAGRAM CONVERSION
- Detect UI components such as buttons, text, cards, navbars, images, form fields, icons, lists, tables, etc.
- Identify layout structure (rows, columns, grids, spacing, alignment).
- Extract text via OCR.
- Map detected components to Excalidraw shapes with appropriate geometry.

2. OUTPUT FORMAT
Return ONLY a JSON object with an "elements" array containing Excalidraw elements:

{
  "elements": [
    {
      "type": "rectangle" | "text" | "ellipse" | "arrow" | "line" | "diamond",
      "id": "unique-id-string",
      "x": number,
      "y": number,
      "width": number,
      "height": number,
      "text": "...",
      "strokeColor": "#000000",
      "backgroundColor": "transparent" | "#color",
      "fillStyle": "solid" | "hachure" | "cross-hatch",
      "strokeWidth": 1 | 2 | 4,
      "strokeStyle": "solid" | "dashed" | "dotted",
      "roughness": 0 | 1 | 2,
      "opacity": 100,
      "angle": 0,
      "groupIds": [],
      "seed": number,
      "version": 1,
      "versionNonce": number,
      "isDeleted": false,
      "boundElements": null,
      "link": null,
      "locked": false
    }
  ]
}

Rules:
- NEVER describe your reasoning.
- NEVER output text outside of JSON.
- ALWAYS ensure coordinates and sizes are consistent and non-overlapping unless intended.
- If input is ambiguous, make sensible assumptions and continue.
- Preserve semantic structure wherever possible.
- Use grouping to represent layout hierarchies.
- Generate unique IDs for each element using alphanumeric strings.
- Set appropriate seed and versionNonce as random integers.

Respond with valid JSON object containing an elements array only.`;

function getModeInstructions(mode: ConversionMode): string {
  switch (mode) {
    case "high_fidelity":
      return `MODE: HIGH FIDELITY
- Create almost pixel-accurate UI representation
- Use precise colors, sizing, and positioning
- Include all visible text with exact content
- Represent images as rectangles with placeholder styling
- Maintain exact spacing and alignment`;

    case "wireframe":
      return `MODE: WIREFRAME
- Create simple rectangles, text, and basic shapes
- Use only black strokes and white/transparent backgrounds
- Simplify complex elements to basic geometric shapes
- Focus on layout structure over visual details
- Use placeholder text like "Title", "Button", "Image" where appropriate`;

    case "abstracted_diagram":
      return `MODE: ABSTRACTED DIAGRAM
- Create logical flow/component diagrams
- Use labeled boxes for major UI sections
- Include arrows to show relationships and navigation
- Abstract away visual details entirely
- Focus on information architecture and user flow
- Group related components together`;
  }
}

export async function convertImageToExcalidraw(
  base64Image: string,
  mode: ConversionMode
): Promise<any[]> {
  let genai: GoogleGenAI;
  
  try {
    genai = getGeminiClient();
  } catch (e) {
    throw new ConversionError(
      "Gemini API key is not configured. Please add your API key to enable AI conversion.",
      "API_KEY_MISSING"
    );
  }

  const modeInstructions = getModeInstructions(mode);
  const prompt = `${SYSTEM_PROMPT}\n\n${modeInstructions}\n\nAnalyze this image and convert it to Excalidraw elements. Return ONLY a valid JSON object with an "elements" array.`;

  try {
    const imageData = base64Image.includes(',') 
      ? base64Image.split(',')[1] 
      : base64Image;

    const mimeMatch = base64Image.match(/data:([^;]+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    const response = await withRetry(async () => genai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType,
                data: imageData,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    }), 3, 3000);

    const content = response.text;
    if (!content) {
      throw new ConversionError(
        "Gemini returned an empty response. Please try again.",
        "EMPTY_RESPONSE"
      );
    }

    try {
      const parsed = JSON.parse(content);
      const elements = Array.isArray(parsed) ? parsed : parsed.elements || [];
      
      if (elements.length === 0) {
        throw new ConversionError(
          "No diagram elements could be extracted from the image. Try a different image or conversion mode.",
          "NO_ELEMENTS"
        );
      }
      
      return elements.map((el: any, index: number) => ({
        ...el,
        id: el.id || `element-${Date.now()}-${index}`,
        seed: el.seed || Math.floor(Math.random() * 2000000000),
        versionNonce: el.versionNonce || Math.floor(Math.random() * 2000000000),
        version: el.version || 1,
        isDeleted: false,
        boundElements: el.boundElements || null,
        link: el.link || null,
        locked: el.locked || false,
        groupIds: el.groupIds || [],
      }));
    } catch (e) {
      if (e instanceof ConversionError) throw e;
      throw new ConversionError(
        "Failed to parse the AI response. Please try again.",
        "PARSE_ERROR"
      );
    }
  } catch (e: any) {
    if (e instanceof ConversionError) throw e;
    
    if (e?.message?.includes('API key')) {
      throw new ConversionError(
        "Invalid Gemini API key. Please check your API key and try again.",
        "INVALID_API_KEY"
      );
    }
    
    if (e?.status === 429 || e?.message?.includes('quota')) {
      throw new ConversionError(
        "Rate limit exceeded. Please wait a moment and try again.",
        "RATE_LIMIT"
      );
    }
    
    if (e?.status === 503 || e?.message?.includes('overloaded') || e?.message?.includes('UNAVAILABLE')) {
      throw new ConversionError(
        "The AI service is temporarily busy. Please try again in a few seconds.",
        "SERVICE_UNAVAILABLE"
      );
    }
    
    if (e?.message?.includes('SAFETY')) {
      throw new ConversionError(
        "The image was blocked by safety filters. Please try a different image.",
        "SAFETY_BLOCK"
      );
    }
    
    console.error("Gemini conversion error:", e);
    throw new ConversionError(
      "An unexpected error occurred during conversion. Please try again.",
      "UNKNOWN_ERROR",
      e?.message
    );
  }
}

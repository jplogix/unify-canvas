import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { convertImageToExcalidraw, ConversionError, type ConversionMode } from "./gemini";
import { insertDesignSchema } from "@shared/schema";
import { z } from "zod";
import { nanoid } from "nanoid";
import rateLimit from "express-rate-limit";

export async function registerRoutes(
  _httpServer: Server,
  app: Express
): Promise<Server> {
  // Designs API
  app.get("/api/designs", async (_req, res) => {
    try {
      const designs = await storage.getAllDesigns();
      res.json(designs);
    } catch {
      res.status(500).json({ error: "Failed to fetch designs" });
    }
  });

  app.get("/api/designs/:id", async (req, res) => {
    try {
      const design = await storage.getDesign(req.params.id);
      if (!design) {
        return res.status(404).json({ error: "Design not found" });
      }
      res.json(design);
    } catch {
      res.status(500).json({ error: "Failed to fetch design" });
    }
  });

  app.post("/api/designs", async (req, res) => {
    try {
      const data = insertDesignSchema.parse(req.body);
      const design = await storage.createDesign(data);
      res.status(201).json(design);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create design" });
    }
  });

  const updateDesignSchema = z.object({
    name: z.string().optional(),
    elements: z.any().optional(),
    appState: z.any().optional(),
    files: z.any().optional(),
  });

  app.put("/api/designs/:id", async (req, res) => {
    try {
      const data = updateDesignSchema.parse(req.body);
      const updateData: Record<string, unknown> = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.elements !== undefined) updateData.elements = data.elements;
      if (data.appState !== undefined) updateData.appState = data.appState;
      if (data.files !== undefined) updateData.files = data.files;
      
      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ error: "No valid fields to update" });
      }
      
      const design = await storage.updateDesign(req.params.id, updateData);
      if (!design) {
        return res.status(404).json({ error: "Design not found" });
      }
      res.json(design);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update design" });
    }
  });

  app.delete("/api/designs/:id", async (req, res) => {
    try {
      const success = await storage.deleteDesign(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Design not found" });
      }
      res.status(204).send();
    } catch {
      res.status(500).json({ error: "Failed to delete design" });
    }
  });

  // Shared Links API
  app.get("/api/share/:shortCode", async (req, res) => {
    try {
      const link = await storage.getSharedLinkByCode(req.params.shortCode);
      if (!link) {
        return res.status(404).json({ error: "Shared link not found" });
      }
      res.json(link);
    } catch {
      res.status(500).json({ error: "Failed to fetch shared link" });
    }
  });

  const shareBodySchema = z.object({
    elements: z.any().default([]),
    appState: z.any().default({}),
    files: z.any().default({}),
    designId: z.string().nullable().optional(),
  });

  app.post("/api/share", async (req, res) => {
    try {
      const parsed = shareBodySchema.parse(req.body);
      const shortCode = nanoid(10);
      const data = {
        shortCode,
        elements: parsed.elements,
        appState: parsed.appState,
        files: parsed.files,
        designId: parsed.designId || null,
      };
      const link = await storage.createSharedLink(data);
      res.status(201).json(link);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Failed to create shared link:", error);
      res.status(500).json({ error: "Failed to create shared link" });
    }
  });

  // AI Image Conversion API
  const convertSchema = z.object({
    image: z.string(),
    mode: z.enum(["high_fidelity", "wireframe", "abstracted_diagram"]),
  });

  // Rate limiting for Gemini API conversion endpoint
  // Limit to 10 requests per minute per IP to prevent rate limit issues
  const convertRateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // 10 requests per window
    message: {
      error: "Too many conversion requests. Please wait a moment and try again.",
      code: "RATE_LIMIT_EXCEEDED"
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.post("/api/convert", convertRateLimiter, async (req, res) => {
    try {
      const { image, mode } = convertSchema.parse(req.body);
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({ 
          error: "Gemini API key not configured. Please add your API key to enable AI conversion.",
          code: "API_KEY_MISSING"
        });
      }

      const elements = await convertImageToExcalidraw(image, mode as ConversionMode);
      res.json({ elements });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid request. Please provide an image and conversion mode.",
          code: "VALIDATION_ERROR"
        });
      }
      
      if (error instanceof ConversionError) {
        console.error(`Conversion error [${error.code}]:`, error.message, error.details);
        return res.status(400).json({ 
          error: error.message,
          code: error.code
        });
      }
      
      console.error("Unexpected conversion error:", error);
      res.status(500).json({ 
        error: "An unexpected error occurred. Please try again.",
        code: "UNKNOWN_ERROR"
      });
    }
  });

  return _httpServer;
}

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCarouselSchema, insertSlideSchema } from "@shared/schema";
import { generateCarouselContent, enhanceSlideContent, generateTrendingTopic } from "./services/gemini";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Generate carousel with AI
  app.post("/api/carousels/generate", async (req, res) => {
    try {
      const { manual, ...carouselData } = req.body;
      const validatedData = insertCarouselSchema.parse(carouselData);
      
      // Create carousel record
      const carousel = await storage.createCarousel(validatedData);
      
      let slides;
      
      if (manual) {
        // Create manual slides with basic template content
        const slidePromises = [];
        for (let i = 1; i <= (validatedData.slideCount || 5); i++) {
          const isIntro = i === 1;
          const isConclusion = i === (validatedData.slideCount || 5);
          
          let title, content;
          
          if (isIntro) {
            title = validatedData.topic;
            content = "Welcome to this carousel! Click to edit this content.";
          } else if (isConclusion) {
            title = "Thank You!";
            content = "Thanks for reading! Follow for more content like this.";
          } else {
            const pointIndex = i - 2;
            const keyPoint = validatedData.keyPoints[pointIndex] || `Point ${i - 1}`;
            title = keyPoint;
            content = "Add your detailed explanation here. Click to edit this slide.";
          }
          
          slidePromises.push(
            storage.createSlide({
              carouselId: carousel.id,
              slideNumber: i,
              title,
              content,
              template: "gradient",
              colorScheme: "purple",
            })
          );
        }
        slides = await Promise.all(slidePromises);
      } else {
        // Generate content with OpenAI
        const generatedContent = await generateCarouselContent({
          topic: validatedData.topic,
          keyPoints: validatedData.keyPoints,
          carouselType: validatedData.carouselType,
          slideCount: validatedData.slideCount || 5,
        });
        
        // Create slides from generated content
        slides = await Promise.all(
          generatedContent.slides.map(slide => 
            storage.createSlide({
              carouselId: carousel.id,
              slideNumber: slide.slideNumber,
              title: slide.title,
              content: slide.content,
              template: "gradient",
              colorScheme: "purple",
            })
          )
        );
      }
      
      res.json({ carousel, slides });
    } catch (error: any) {
      console.error("Generate carousel error:", error);
      res.status(400).json({ 
        message: error.message || "Failed to generate carousel" 
      });
    }
  });

  // Get carousel with slides
  app.get("/api/carousels/:id", async (req, res) => {
    try {
      const carousel = await storage.getCarousel(req.params.id);
      if (!carousel) {
        return res.status(404).json({ message: "Carousel not found" });
      }
      
      const slides = await storage.getSlidesByCarousel(carousel.id);
      res.json({ carousel, slides });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update slide
  app.patch("/api/slides/:id", async (req, res) => {
    try {
      const updates = z.object({
        title: z.string().optional(),
        content: z.string().optional(),
        template: z.string().optional(),
        colorScheme: z.string().optional(),
        backgroundColor: z.string().optional(),
        textColor: z.string().optional(),
      }).parse(req.body);
      
      const slide = await storage.updateSlide(req.params.id, updates);
      if (!slide) {
        return res.status(404).json({ message: "Slide not found" });
      }
      
      res.json(slide);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Enhance slide content with AI
  app.post("/api/slides/:id/enhance", async (req, res) => {
    try {
      const slide = await storage.getSlide(req.params.id);
      if (!slide) {
        return res.status(404).json({ message: "Slide not found" });
      }

      const carousel = await storage.getCarousel(slide.carouselId);
      if (!carousel) {
        return res.status(404).json({ message: "Carousel not found" });
      }

      const enhanced = await enhanceSlideContent(
        slide.title,
        slide.content,
        carousel.carouselType
      );

      const updatedSlide = await storage.updateSlide(slide.id, {
        title: enhanced.title,
        content: enhanced.content,
      });

      res.json(updatedSlide);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Create new slide
  app.post("/api/slides", async (req, res) => {
    try {
      const validatedData = insertSlideSchema.parse(req.body);
      const slide = await storage.createSlide(validatedData);
      res.json(slide);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Delete slide
  app.delete("/api/slides/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteSlide(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Slide not found" });
      }
      res.json({ message: "Slide deleted" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate trending topic
  app.post("/api/trending-topic", async (req, res) => {
    try {
      const trendingTopic = await generateTrendingTopic();
      res.json(trendingTopic);
    } catch (error: any) {
      console.error("Generate trending topic error:", error);
      res.status(400).json({ 
        message: error.message || "Failed to generate trending topic" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

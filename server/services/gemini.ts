import { GoogleGenAI } from "@google/genai";

// the newest Gemini model series is "gemini-2.5-flash" or gemini-2.5-pro"
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface CarouselGenerationRequest {
  topic: string;
  keyPoints: string[];
  carouselType: string;
  slideCount: number;
}

export interface GeneratedSlide {
  slideNumber: number;
  title: string;
  content: string;
  template?: string;
}

export interface CarouselGenerationResponse {
  slides: GeneratedSlide[];
  totalSlides: number;
}

export async function generateCarouselContent(
  request: CarouselGenerationRequest
): Promise<CarouselGenerationResponse> {
  try {
    const prompt = `Generate an Instagram carousel with ${request.slideCount} slides about "${request.topic}".

Carousel Type: ${request.carouselType}
Key Points: ${request.keyPoints.join(", ")}

Create slides that are:
- Instagram-optimized (concise, engaging, visual)
- Educational and valuable
- Following the ${request.carouselType} format
- Each slide should have a clear title and content
- First slide should be an introduction/hook
- Last slide should be a conclusion/call-to-action

For each slide, provide:
- slideNumber (1-${request.slideCount})
- title (short, catchy headline)
- content (brief, valuable information)

Respond with a JSON object containing an array of slides:
{
  "slides": [
    {
      "slideNumber": 1,
      "title": "Slide Title",
      "content": "Slide content here"
    }
  ],
  "totalSlides": ${request.slideCount}
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: "You are an expert Instagram content creator specializing in educational carousels. Create engaging, valuable content that performs well on Instagram.",
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            slides: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  slideNumber: { type: "number" },
                  title: { type: "string" },
                  content: { type: "string" }
                },
                required: ["slideNumber", "title", "content"]
              }
            },
            totalSlides: { type: "number" }
          },
          required: ["slides", "totalSlides"]
        }
      },
      contents: prompt,
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const result = JSON.parse(resultText);
    
    if (!result.slides || !Array.isArray(result.slides)) {
      throw new Error("Invalid response format from Gemini");
    }

    return {
      slides: result.slides,
      totalSlides: result.totalSlides || result.slides.length
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(`Failed to generate carousel content: ${error.message}`);
  }
}

export async function enhanceSlideContent(
  title: string, 
  content: string, 
  carouselType: string
): Promise<{ title: string; content: string }> {
  try {
    const prompt = `Enhance this Instagram carousel slide for better engagement:

Title: ${title}
Content: ${content}
Carousel Type: ${carouselType}

Make the title more catchy and the content more engaging while keeping it concise and Instagram-appropriate. Respond with JSON:
{
  "title": "Enhanced title",
  "content": "Enhanced content"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: "You are an Instagram content optimization expert. Enhance content for maximum engagement while keeping it concise.",
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            title: { type: "string" },
            content: { type: "string" }
          },
          required: ["title", "content"]
        }
      },
      contents: prompt,
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const result = JSON.parse(resultText);
    
    return {
      title: result.title || title,
      content: result.content || content
    };

  } catch (error: any) {
    console.error("Gemini Enhancement Error:", error);
    throw new Error(`Failed to enhance slide content: ${error.message}`);
  }
}

export interface TrendingTopicSuggestion {
  topic: string;
  keyPoints: string[];
  carouselType: string;
  slideCount: number;
  category: string;
}

export async function generateTrendingTopic(): Promise<TrendingTopicSuggestion> {
  try {
    const currentDate = new Date().toISOString().split('T')[0];
    const prompt = `Generate a trending and engaging Instagram carousel topic for ${currentDate}. 

Consider current trends, seasonal relevance, and popular content categories like:
- Health & Wellness
- Productivity & Personal Development
- Technology & Social Media
- Business & Entrepreneurship  
- Lifestyle & Travel
- Education & Learning
- Finance & Money
- Fitness & Nutrition

Create a complete carousel suggestion with:
- A catchy, trending topic title
- 4-6 specific key points that would make great slides
- The most suitable carousel type (tips, step-guide, before-after, or myths)
- Recommended number of slides (3-8)
- Category it belongs to

Make it something that would perform well on Instagram right now and provide real value to viewers.

Respond with JSON:
{
  "topic": "Trending topic title",
  "keyPoints": ["Point 1", "Point 2", "Point 3", "Point 4"],
  "carouselType": "tips|step-guide|before-after|myths",
  "slideCount": 5,
  "category": "Category name"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: "You are a social media trend expert and Instagram content strategist. Generate engaging, trending topics that would perform well on Instagram carousels.",
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            topic: { type: "string" },
            keyPoints: {
              type: "array",
              items: { type: "string" }
            },
            carouselType: { 
              type: "string",
              enum: ["tips", "step-guide", "before-after", "myths"]
            },
            slideCount: { type: "number" },
            category: { type: "string" }
          },
          required: ["topic", "keyPoints", "carouselType", "slideCount", "category"]
        }
      },
      contents: prompt,
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const result = JSON.parse(resultText);
    
    if (!result.topic || !result.keyPoints || !Array.isArray(result.keyPoints)) {
      throw new Error("Invalid trending topic response format");
    }

    return {
      topic: result.topic,
      keyPoints: result.keyPoints,
      carouselType: result.carouselType || "tips",
      slideCount: Math.min(Math.max(result.slideCount || 5, 3), 10),
      category: result.category || "General"
    };

  } catch (error: any) {
    console.error("Gemini Trending Topic Error:", error);
    throw new Error(`Failed to generate trending topic: ${error.message}`);
  }
}
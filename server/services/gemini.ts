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
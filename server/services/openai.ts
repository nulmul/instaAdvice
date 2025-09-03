import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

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

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert Instagram content creator specializing in educational carousels. Create engaging, valuable content that performs well on Instagram."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 2000,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    if (!result.slides || !Array.isArray(result.slides)) {
      throw new Error("Invalid response format from OpenAI");
    }

    return {
      slides: result.slides,
      totalSlides: result.totalSlides || result.slides.length
    };

  } catch (error: any) {
    console.error("OpenAI API Error:", error);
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

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an Instagram content optimization expert. Enhance content for maximum engagement while keeping it concise."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
      max_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      title: result.title || title,
      content: result.content || content
    };

  } catch (error: any) {
    console.error("OpenAI Enhancement Error:", error);
    throw new Error(`Failed to enhance slide content: ${error.message}`);
  }
}

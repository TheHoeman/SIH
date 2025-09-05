import OpenAI from "openai";
import type { InsertAdvisory } from "@shared/schema";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key" 
});

export interface CropDiseaseAnalysis {
  diseaseDetected: string;
  confidence: number;
  recommendations: string;
  severity: 'low' | 'medium' | 'high';
  treatment: string[];
}

export interface FarmingAdvice {
  title: string;
  content: string;
  type: 'disease' | 'irrigation' | 'fertilizer' | 'weather' | 'market';
  confidence: number;
  actionItems: string[];
}

export async function analyzeCropImage(
  base64Image: string, 
  language: string = 'en'
): Promise<CropDiseaseAnalysis> {
  try {
    const languageMap: Record<string, string> = {
      'en': 'English',
      'hi': 'Hindi',
      'pa': 'Punjabi',
      'gu': 'Gujarati'
    };

    const responseLanguage = languageMap[language] || 'English';

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an expert agricultural pathologist. Analyze the crop image for diseases, pests, and nutrient deficiencies. Respond in ${responseLanguage} with JSON format: { "diseaseDetected": string, "confidence": number (0-100), "recommendations": string, "severity": "low|medium|high", "treatment": string[] }`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this crop image for diseases, pests, or nutrient deficiencies. Provide detailed recommendations in ${responseLanguage}.`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      diseaseDetected: result.diseaseDetected || 'Unknown condition detected',
      confidence: Math.max(0, Math.min(100, result.confidence || 50)),
      recommendations: result.recommendations || 'Consult local agricultural expert',
      severity: result.severity || 'medium',
      treatment: result.treatment || []
    };
  } catch (error) {
    throw new Error("Failed to analyze crop image: " + (error as Error).message);
  }
}

export async function generateFarmingAdvice(
  query: string,
  context: {
    location?: string;
    cropType?: string;
    soilData?: any;
    weatherData?: any;
  },
  language: string = 'en'
): Promise<FarmingAdvice> {
  try {
    const languageMap: Record<string, string> = {
      'en': 'English',
      'hi': 'Hindi',
      'pa': 'Punjabi',
      'gu': 'Gujarati'
    };

    const responseLanguage = languageMap[language] || 'English';

    const systemPrompt = `You are an expert agricultural advisor with deep knowledge of Indian farming practices. Provide practical, actionable advice for farmers. Consider local conditions, traditional methods, and modern techniques. Respond in ${responseLanguage} with JSON format: { "title": string, "content": string, "type": "disease|irrigation|fertilizer|weather|market", "confidence": number (0-100), "actionItems": string[] }`;

    const userPrompt = `
    Farmer's question: ${query}
    
    Context:
    ${context.location ? `Location: ${context.location}` : ''}
    ${context.cropType ? `Crop: ${context.cropType}` : ''}
    ${context.soilData ? `Soil data: ${JSON.stringify(context.soilData)}` : ''}
    ${context.weatherData ? `Weather: ${JSON.stringify(context.weatherData)}` : ''}
    
    Provide specific, actionable advice in ${responseLanguage}.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
      max_tokens: 800,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');

    return {
      title: result.title || 'Farming Advice',
      content: result.content || 'General farming guidance provided',
      type: result.type || 'general',
      confidence: Math.max(0, Math.min(100, result.confidence || 75)),
      actionItems: result.actionItems || []
    };
  } catch (error) {
    throw new Error("Failed to generate farming advice: " + (error as Error).message);
  }
}

export async function translateText(
  text: string,
  targetLanguage: string
): Promise<string> {
  try {
    const languageMap: Record<string, string> = {
      'en': 'English',
      'hi': 'Hindi',
      'pa': 'Punjabi',
      'gu': 'Gujarati'
    };

    const targetLang = languageMap[targetLanguage] || 'English';

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a professional translator specializing in agricultural terminology. Translate the following text to ${targetLang}, maintaining agricultural context and meaning.`
        },
        {
          role: "user",
          content: text
        }
      ],
      max_tokens: 500,
    });

    return response.choices[0].message.content || text;
  } catch (error) {
    throw new Error("Failed to translate text: " + (error as Error).message);
  }
}

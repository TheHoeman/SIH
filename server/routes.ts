import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { 
  insertUserSchema, 
  insertAdvisorySchema, 
  insertCropScanSchema, 
  insertVoiceQuerySchema,
  insertSoilHealthDataSchema
} from "@shared/schema";
import { analyzeCropImage, generateFarmingAdvice, translateText } from "./services/openai";
import { getWeatherData } from "./services/weather";
import multer from "multer";
import { randomUUID } from "crypto";

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // User management
  app.post('/api/users', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByPhone(userData.phoneNumber);
      if (existingUser) {
        return res.json(existingUser);
      }
      
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(400).json({ message: 'Failed to create user', error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get('/api/users/:phoneNumber', async (req, res) => {
    try {
      const { phoneNumber } = req.params;
      const user = await storage.getUserByPhone(phoneNumber);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      res.json(user);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });

  app.patch('/api/users/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertUserSchema.partial().parse(req.body);
      
      const user = await storage.updateUser(id, updates);
      res.json(user);
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(400).json({ message: 'Failed to update user' });
    }
  });

  // Voice queries
  app.post('/api/voice-query', async (req, res) => {
    try {
      const schema = z.object({
        userId: z.string(),
        query: z.string(),
        language: z.string().default('en'),
        context: z.object({
          location: z.string().optional(),
          cropType: z.string().optional(),
        }).optional(),
      });

      const { userId, query, language, context } = schema.parse(req.body);
      
      // Get user data for context
      const user = await storage.getUser(userId);
      const soilData = await storage.getSoilHealthData(userId);
      const weatherData = await getWeatherData(context?.location || user?.location || 'Delhi', language);
      
      // Generate advice using AI
      const advice = await generateFarmingAdvice(query, {
        location: context?.location || user?.location,
        cropType: context?.cropType,
        soilData: soilData || undefined,
        weatherData: weatherData.current,
      }, language);

      // Store voice query
      const voiceQuery = await storage.createVoiceQuery({
        userId,
        query,
        response: advice.content,
        language,
      });

      // Create advisory
      const advisory = await storage.createAdvisory({
        userId,
        type: advice.type,
        title: advice.title,
        content: advice.content,
        language,
        confidence: advice.confidence,
      });

      res.json({
        voiceQuery,
        advisory,
        advice,
      });
    } catch (error) {
      console.error('Error processing voice query:', error);
      res.status(500).json({ 
        message: 'Failed to process voice query', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Crop scanning
  app.post('/api/crop-scan', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No image file provided' });
      }

      const schema = z.object({
        userId: z.string(),
        language: z.string().default('en'),
      });

      const { userId, language } = schema.parse(req.body);
      
      // Convert image to base64
      const base64Image = req.file.buffer.toString('base64');
      
      // Analyze image using AI
      const analysis = await analyzeCropImage(base64Image, language);
      
      // Store image URL (in real implementation, upload to cloud storage)
      const imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;
      
      // Store crop scan
      const cropScan = await storage.createCropScan({
        userId,
        imageUrl,
        diseaseDetected: analysis.diseaseDetected,
        confidence: analysis.confidence,
        recommendations: analysis.recommendations,
        language,
      });

      // Create advisory if disease detected
      if (analysis.diseaseDetected && analysis.diseaseDetected !== 'Unknown condition detected') {
        await storage.createAdvisory({
          userId,
          type: 'disease',
          title: `${analysis.diseaseDetected} Detected`,
          content: analysis.recommendations,
          language,
          imageUrl,
          confidence: analysis.confidence,
        });
      }

      res.json({
        cropScan,
        analysis,
      });
    } catch (error) {
      console.error('Error processing crop scan:', error);
      res.status(500).json({ 
        message: 'Failed to process crop scan', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Get user's advisories
  app.get('/api/advisories/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      
      let advisories = await storage.getAdvisoriesByUser(userId, limit);
      
      // Create some demo advisories if none exist
      if (advisories.length === 0) {
        // First ensure the user exists
        let user = await storage.getUserByPhone(`demo-${userId}`);
        if (!user) {
          user = await storage.createUser({
            phoneNumber: `demo-${userId}`,
            name: 'Demo User',
            language: 'en',
            location: 'Delhi',
          });
        }

        const demoAdvisories = [
          {
            userId: user.id,
            type: 'weather',
            title: 'Weather Alert',
            content: 'Light rainfall expected in the next 2 days. Good time for sowing if soil moisture is adequate.',
            language: 'en',
            confidence: 85,
          },
          {
            userId: user.id,
            type: 'fertilizer',
            title: 'Fertilizer Recommendation',
            content: 'Based on soil analysis, apply NPK fertilizer at 120:60:40 kg/ha for optimal crop growth.',
            language: 'en',
            confidence: 90,
          },
          {
            userId: user.id,
            type: 'irrigation',
            title: 'Irrigation Schedule',
            content: 'Reduce watering frequency by 20% this week due to increased humidity levels.',
            language: 'en',
            confidence: 80,
          }
        ];
        
        for (const advisory of demoAdvisories) {
          await storage.createAdvisory(advisory);
        }
        
        advisories = await storage.getAdvisoriesByUser(user.id, limit);
      }
      
      res.json(advisories);
    } catch (error) {
      console.error('Error fetching advisories:', error);
      res.status(500).json({ message: 'Failed to fetch advisories' });
    }
  });

  // Rate advisory
  app.patch('/api/advisories/:id/rate', async (req, res) => {
    try {
      const { id } = req.params;
      const schema = z.object({
        rating: z.number().min(1).max(5),
      });
      
      const { rating } = schema.parse(req.body);
      const advisory = await storage.updateAdvisoryRating(id, rating);
      
      res.json(advisory);
    } catch (error) {
      console.error('Error rating advisory:', error);
      res.status(400).json({ message: 'Failed to rate advisory' });
    }
  });

  // Mark advisory as read
  app.patch('/api/advisories/:id/read', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markAdvisoryAsRead(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking advisory as read:', error);
      res.status(500).json({ message: 'Failed to mark advisory as read' });
    }
  });

  // Weather data
  app.get('/api/weather', async (req, res) => {
    try {
      const location = req.query.location as string || 'Delhi';
      const language = req.query.language as string || 'en';
      
      const weatherData = await getWeatherData(location, language);
      res.json(weatherData);
    } catch (error) {
      console.error('Error fetching weather:', error);
      res.status(500).json({ message: 'Failed to fetch weather data' });
    }
  });

  // Weather data with location parameter
  app.get('/api/weather/:location/:language', async (req, res) => {
    try {
      const { location, language } = req.params;
      
      const weatherData = await getWeatherData(location, language);
      res.json(weatherData);
    } catch (error) {
      console.error('Error fetching weather:', error);
      res.status(500).json({ message: 'Failed to fetch weather data' });
    }
  });

  // Soil health data
  app.get('/api/soil-health/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      let soilData = await storage.getSoilHealthData(userId);
      
      // Create demo soil health data if none exists
      if (!soilData) {
        // First ensure the user exists
        let user = await storage.getUserByPhone(`demo-${userId}`);
        if (!user) {
          user = await storage.createUser({
            phoneNumber: `demo-${userId}`,
            name: 'Demo User',
            language: 'en',
            location: 'Delhi',
          });
        }

        const demoSoilData = {
          userId: user.id,
          phLevel: '6.8',
          organicCarbon: '1.2%',
          nitrogen: 'Medium',
          phosphorus: 'High',
          potassium: 'Low',
          recommendations: 'Consider adding potassium-rich fertilizers. Your soil pH is optimal for most crops. Organic matter is good but can be improved with compost.'
        };
        
        soilData = await storage.upsertSoilHealthData(demoSoilData);
      }
      
      res.json(soilData);
    } catch (error) {
      console.error('Error fetching soil health data:', error);
      res.status(500).json({ message: 'Failed to fetch soil health data' });
    }
  });

  app.post('/api/soil-health', async (req, res) => {
    try {
      const soilData = insertSoilHealthDataSchema.parse(req.body);
      const result = await storage.upsertSoilHealthData(soilData);
      res.json(result);
    } catch (error) {
      console.error('Error updating soil health data:', error);
      res.status(400).json({ message: 'Failed to update soil health data' });
    }
  });

  // Translation endpoint
  app.post('/api/translate', async (req, res) => {
    try {
      const schema = z.object({
        text: z.string(),
        targetLanguage: z.string(),
      });
      
      const { text, targetLanguage } = schema.parse(req.body);
      const translatedText = await translateText(text, targetLanguage);
      
      res.json({ translatedText });
    } catch (error) {
      console.error('Error translating text:', error);
      res.status(500).json({ message: 'Failed to translate text' });
    }
  });

  // Get user's crop scans
  app.get('/api/crop-scans/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const cropScans = await storage.getCropScansByUser(userId, limit);
      res.json(cropScans);
    } catch (error) {
      console.error('Error fetching crop scans:', error);
      res.status(500).json({ message: 'Failed to fetch crop scans' });
    }
  });

  // Get user's voice queries
  app.get('/api/voice-queries/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      
      const voiceQueries = await storage.getVoiceQueriesByUser(userId, limit);
      res.json(voiceQueries);
    } catch (error) {
      console.error('Error fetching voice queries:', error);
      res.status(500).json({ message: 'Failed to fetch voice queries' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

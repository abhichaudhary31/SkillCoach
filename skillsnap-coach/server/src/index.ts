import dotenv from 'dotenv';

// Load environment variables FIRST before any other imports
dotenv.config();

import express, { type Request, type Response } from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import {
  SkillCardRequestSchema,
  DetectionsRequestSchema,
} from './schemas.js';
import { generateSkillCard, generateDetections } from './gemini.js';

const app = express();
const PORT = process.env.PORT || 5174;

// Middleware
app.use(cors());
app.use(express.json({ limit: '3mb' }));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

app.use('/api/', apiLimiter);

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// POST /api/skillcard
app.post('/api/skillcard', async (req: Request, res: Response) => {
  try {
    const body = SkillCardRequestSchema.parse(req.body);

    // Validate image size if provided
    if (body.imageBase64 && body.imageBase64.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image too large. Max 2MB.' });
    }

    const skillCard = await generateSkillCard({
      skillId: body.skillId,
      role: body.role,
      locale: body.locale,
      imageBase64: body.imageBase64,
      context: body.context,
    });

    res.json(skillCard);
  } catch (error: any) {
    console.error('SkillCard API error:', error);
    res.status(400).json({
      error: error.message || 'Failed to generate skill card',
    });
  }
});

// POST /api/detections
app.post('/api/detections', async (req: Request, res: Response) => {
  try {
    const body = DetectionsRequestSchema.parse(req.body);

    // Validate image size
    if (body.imageBase64.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image too large. Max 2MB.' });
    }

    const detections = await generateDetections({
      skillId: body.skillId,
      role: body.role,
      imageBase64: body.imageBase64,
    });

    res.json(detections);
  } catch (error: any) {
    console.error('Detections API error:', error);
    res.status(400).json({
      error: error.message || 'Failed to generate detections',
    });
  }
});

// POST /api/analyze (convenience endpoint)
app.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const body = SkillCardRequestSchema.parse(req.body);

    // Validate image size if provided
    if (body.imageBase64 && body.imageBase64.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image too large. Max 2MB.' });
    }

    // Generate skillcard
    const skillCard = await generateSkillCard({
      skillId: body.skillId,
      role: body.role,
      locale: body.locale,
      imageBase64: body.imageBase64,
      context: body.context,
    });

    // Generate detections if image provided
    let detections = undefined;
    if (body.imageBase64) {
      try {
        detections = await generateDetections({
          skillId: body.skillId,
          role: body.role,
          imageBase64: body.imageBase64,
        });
      } catch (error) {
        console.error('Detections failed in analyze endpoint:', error);
        // Continue without detections
      }
    }

    res.json({ skillcard: skillCard, detections });
  } catch (error: any) {
    console.error('Analyze API error:', error);
    res.status(400).json({
      error: error.message || 'Failed to analyze',
    });
  }
});

app.listen(PORT, () => {
  console.log(`SkillSnap Coach API running on http://localhost:${PORT}`);
  console.log(`Model: ${process.env.GEMINI_MODEL || 'gemini-2.0-flash-exp'}`);
});

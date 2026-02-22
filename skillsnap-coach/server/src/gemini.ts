import dotenv from 'dotenv';

// Load environment variables first
dotenv.config();

import { GoogleGenerativeAI } from '@google/generative-ai';
import { zodToJsonSchema } from 'zod-to-json-schema';
import {
  SkillCardSchema,
  DetectionsSchema,
  type SkillCard,
  type Detections,
} from './schemas.js';
import {
  SKILLCARD_SYSTEM_PROMPT,
  buildSkillCardUserPrompt,
  DETECTIONS_SYSTEM_PROMPT,
  buildDetectionsUserPrompt,
} from './prompts.js';
import { FALLBACK_SKILLCARDS } from './fallbacks.js';
import { getLabelsForSkill } from './detectionLabels.js';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('GEMINI_API_KEY not found in environment');
}

const genAI = new GoogleGenerativeAI(apiKey);
const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

// Helper to convert Zod schema to Gemini-compatible JSON schema
// Gemini doesn't support $ref, definitions, $schema, or additionalProperties fields
function toGeminiSchema(schema: any): any {
  if (!schema || typeof schema !== 'object') {
    return schema;
  }

  // If this is a $ref, we need to inline it from definitions
  if (schema.$ref && schema.$ref.startsWith('#/definitions/')) {
    return schema; // Will be resolved in the main conversion
  }

  const result: any = {};

  // Copy all properties except unsupported ones
  for (const [key, value] of Object.entries(schema)) {
    if (key === '$schema' || key === 'definitions' || key === '$ref' || key === 'additionalProperties') {
      continue;
    }

    if (key === 'properties' && typeof value === 'object') {
      result.properties = {};
      for (const [propKey, propValue] of Object.entries(value as any)) {
        result.properties[propKey] = toGeminiSchema(propValue);
      }
    } else if (key === 'items') {
      result.items = toGeminiSchema(value);
    } else if (key === 'anyOf' || key === 'oneOf' || key === 'allOf') {
      result[key] = (value as any[]).map(toGeminiSchema);
    } else {
      result[key] = value;
    }
  }

  return result;
}

function zodToGeminiSchema(zodSchema: any, name: string): any {
  const jsonSchema = zodToJsonSchema(zodSchema, name);
  
  // Inline all $ref definitions
  const inlineRefs = (obj: any, defs: any): any => {
    if (!obj || typeof obj !== 'object') return obj;
    
    if (obj.$ref) {
      const refPath = obj.$ref.replace('#/definitions/', '');
      if (defs[refPath]) {
        return inlineRefs(defs[refPath], defs);
      }
    }
    
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (key === 'properties') {
        result.properties = {};
        for (const [propKey, propValue] of Object.entries(value as any)) {
          result.properties[propKey] = inlineRefs(propValue, defs);
        }
      } else if (key === 'items') {
        result.items = inlineRefs(value, defs);
      } else if (key === 'anyOf' || key === 'oneOf' || key === 'allOf') {
        result[key] = (value as any[]).map(v => inlineRefs(v, defs));
      } else if (key !== 'definitions' && key !== '$schema' && key !== '$ref' && key !== 'additionalProperties') {
        result[key] = value;
      }
    }
    return result;
  };
  
  const definitions = jsonSchema.definitions || {};
  const inlined = inlineRefs(jsonSchema, definitions);
  
  // Remove unsupported fields
  return toGeminiSchema(inlined);
}

interface SkillCardParams {
  skillId: string;
  role: string;
  locale?: string;
  imageBase64?: string;
  context?: { site?: string; shift?: string };
}

interface DetectionsParams {
  skillId: string;
  role: string;
  imageBase64: string;
}

export async function generateSkillCard(params: SkillCardParams): Promise<SkillCard> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: zodToGeminiSchema(SkillCardSchema, 'SkillCardSchema'),
      },
    });

    const userPrompt = buildSkillCardUserPrompt({
      role: params.role,
      skillId: params.skillId,
      locale: params.locale,
      context: params.context,
      hasImage: !!params.imageBase64,
    });

    const parts: any[] = [
      { text: SKILLCARD_SYSTEM_PROMPT },
      { text: userPrompt },
    ];

    if (params.imageBase64) {
      // Extract base64 data from data URL
      const base64Data = params.imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const mimeType = params.imageBase64.match(/^data:(image\/\w+);base64,/)?.[1] || 'image/jpeg';
      
      parts.push({
        inlineData: {
          data: base64Data,
          mimeType,
        },
      });
    }

    const result = await model.generateContent(parts);
    const response = result.response;
    const text = response.text();

    // Parse and validate
    const parsed = JSON.parse(text);
    const validated = SkillCardSchema.parse(parsed);
    return validated;
  } catch (error) {
    console.error('SkillCard generation error:', error);
    // Return fallback
    return FALLBACK_SKILLCARDS[params.skillId] || FALLBACK_SKILLCARDS['LADDER_001'];
  }
}

export async function generateDetections(params: DetectionsParams): Promise<Detections> {
  try {
    const labelsAllowed = getLabelsForSkill(params.role, params.skillId);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: zodToGeminiSchema(DetectionsSchema, 'DetectionsSchema'),
      },
    });

    const userPrompt = buildDetectionsUserPrompt({
      role: params.role,
      skillId: params.skillId,
      labelsAllowed,
    });

    // Extract base64 data from data URL
    const base64Data = params.imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const mimeType = params.imageBase64.match(/^data:(image\/\w+);base64,/)?.[1] || 'image/jpeg';

    const parts = [
      { text: DETECTIONS_SYSTEM_PROMPT },
      { text: userPrompt },
      {
        inlineData: {
          data: base64Data,
          mimeType,
        },
      },
    ];

    const result = await model.generateContent(parts);
    const response = result.response;
    const text = response.text();

    // Parse and validate
    const parsed = JSON.parse(text);
    const validated = DetectionsSchema.parse(parsed);
    return validated;
  } catch (error) {
    console.error('Detections generation error:', error);
    // Return empty detections with limitation note
    return {
      imageSummary: 'Unable to analyze image due to processing error.',
      detections: [],
      overallRiskNotes: [],
      limitations: ['Image analysis failed. Please verify conditions manually and follow site SOPs.'],
    };
  }
}

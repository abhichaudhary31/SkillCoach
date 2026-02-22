import { z } from 'zod';

// SkillCard Schema
export const SkillCardStepSchema = z.object({
  say: z.string(),
  do: z.string(),
  why: z.string(),
});

export const SkillCardWatchOutSchema = z.object({
  issue: z.string(),
  why: z.string(),
  fix: z.string(),
});

export const QuizQuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).min(2).max(4),
  correctAnswer: z.number().min(0).max(3),
});

export const SkillCardTeachBackSchema = z.object({
  questions: z.array(QuizQuestionSchema).min(4).max(7),
});

export const SkillCardSchema = z.object({
  title: z.string(),
  timeSeconds: z.number().min(30).max(90),
  steps: z.array(SkillCardStepSchema).min(3).max(6),
  watchOutFor: z.array(SkillCardWatchOutSchema).min(1).max(5),
  teachBack: SkillCardTeachBackSchema,
  whenToEscalate: z.array(z.string()),
  disclaimer: z.string(),
});

export type SkillCard = z.infer<typeof SkillCardSchema>;

// Detections Schema
export const BoundingBoxSchema = z.object({
  x1: z.number().int().min(0).max(1000),
  y1: z.number().int().min(0).max(1000),
  x2: z.number().int().min(0).max(1000),
  y2: z.number().int().min(0).max(1000),
});

export const DetectionSchema = z.object({
  label: z.string(),
  box_2d: BoundingBoxSchema,
  confidence: z.number().min(0).max(1),
  riskLevel: z.enum(['low', 'medium', 'high']),
  note: z.string(),
});

export const DetectionsSchema = z.object({
  imageSummary: z.string(),
  detections: z.array(DetectionSchema).max(12),
  overallRiskNotes: z.array(z.string()).max(4),
  limitations: z.array(z.string()).max(3),
});

export type Detections = z.infer<typeof DetectionsSchema>;

// Request Schemas
export const SkillCardRequestSchema = z.object({
  skillId: z.string(),
  role: z.enum(['construction', 'retail', 'healthline']),
  locale: z.string().optional(),
  imageBase64: z.string().optional(),
  context: z.object({
    site: z.string().optional(),
    shift: z.string().optional(),
  }).optional(),
});

export type SkillCardRequest = z.infer<typeof SkillCardRequestSchema>;

export const DetectionsRequestSchema = z.object({
  skillId: z.string(),
  role: z.enum(['construction', 'retail', 'healthline']),
  imageBase64: z.string(),
});

export type DetectionsRequest = z.infer<typeof DetectionsRequestSchema>;

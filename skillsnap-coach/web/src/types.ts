export interface SkillCardStep {
  say: string;
  do: string;
  why: string;
}

export interface SkillCardWatchOut {
  issue: string;
  why: string;
  fix: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface SkillCardTeachBack {
  questions: QuizQuestion[];
}

export interface SkillCard {
  title: string;
  timeSeconds: number;
  steps: SkillCardStep[];
  watchOutFor: SkillCardWatchOut[];
  teachBack: SkillCardTeachBack;
  whenToEscalate: string[];
  disclaimer: string;
}

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Detection {
  label: string;
  box_2d: BoundingBox;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
  note: string;
}

export interface Detections {
  imageSummary: string;
  detections: Detection[];
  overallRiskNotes: string[];
  limitations: string[];
}

export interface AnalyzeResponse {
  skillcard: SkillCard;
  detections?: Detections;
}

export interface CompletionRecord {
  skillId: string;
  role: string;
  timestamp: string;
  quizAnswers: number[];
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
}

export type Role = 'construction' | 'retail' | 'healthline';

export interface DemoSkill {
  id: string;
  label: string;
  role: Role;
}

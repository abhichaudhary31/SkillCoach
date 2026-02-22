import type { AnalyzeResponse, SkillCard } from './types';
import { API_BASE_URL } from './constants';

export async function analyzeSkill(params: {
  skillId: string;
  role: string;
  imageBase64?: string;
  locale?: string;
  context?: { site?: string; shift?: string };
}): Promise<AnalyzeResponse> {
  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to analyze');
  }

  return response.json();
}

export async function generateSkillCard(params: {
  skillId: string;
  role: string;
  imageBase64?: string;
  locale?: string;
  context?: { site?: string; shift?: string };
}): Promise<SkillCard> {
  const response = await fetch(`${API_BASE_URL}/skillcard`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate skill card');
  }

  return response.json();
}

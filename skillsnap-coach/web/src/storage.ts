import localforage from 'localforage';
import type { SkillCard, CompletionRecord } from './types';

// Configure localforage
const skillcardsStore = localforage.createInstance({
  name: 'skillsnap-coach',
  storeName: 'skillcards',
});

const completionsStore = localforage.createInstance({
  name: 'skillsnap-coach',
  storeName: 'completions',
});

interface CachedSkillCard {
  skillcard: SkillCard;
  timestamp: string;
  role: string;
  skillId: string;
}

export async function cacheSkillCard(
  role: string,
  skillId: string,
  skillcard: SkillCard
): Promise<void> {
  const key = `${role}-${skillId}`;
  const cached: CachedSkillCard = {
    skillcard,
    timestamp: new Date().toISOString(),
    role,
    skillId,
  };
  await skillcardsStore.setItem(key, cached);

  // Keep only last 10
  const keys = await skillcardsStore.keys();
  if (keys.length > 10) {
    // Get all cached items
    const items: Array<{ key: string; cached: CachedSkillCard }> = [];
    for (const k of keys) {
      const item = await skillcardsStore.getItem<CachedSkillCard>(k);
      if (item) {
        items.push({ key: k, cached: item });
      }
    }
    // Sort by timestamp
    items.sort((a, b) => new Date(a.cached.timestamp).getTime() - new Date(b.cached.timestamp).getTime());
    // Remove oldest
    const toRemove = items.slice(0, items.length - 10);
    for (const item of toRemove) {
      await skillcardsStore.removeItem(item.key);
    }
  }
}

export async function getCachedSkillCard(
  role: string,
  skillId: string
): Promise<SkillCard | null> {
  const key = `${role}-${skillId}`;
  const cached = await skillcardsStore.getItem<CachedSkillCard>(key);
  return cached?.skillcard || null;
}

export async function saveCompletion(record: CompletionRecord): Promise<void> {
  const key = `completion-${Date.now()}`;
  await completionsStore.setItem(key, record);
}

export async function getAllCompletions(): Promise<CompletionRecord[]> {
  const keys = await completionsStore.keys();
  const records: CompletionRecord[] = [];
  for (const key of keys) {
    const record = await completionsStore.getItem<CompletionRecord>(key);
    if (record) {
      records.push(record);
    }
  }
  return records;
}

export async function getSkillCompletionStatus(
  role: string,
  skillId: string
): Promise<{ completed: boolean; passed: boolean; attempts: number }> {
  const records = await getAllCompletions();
  const skillRecords = records.filter(
    (r) => r.role === role && r.skillId === skillId
  );
  
  if (skillRecords.length === 0) {
    return { completed: false, passed: false, attempts: 0 };
  }

  const hasPassed = skillRecords.some((r) => r.passed);
  return {
    completed: true,
    passed: hasPassed,
    attempts: skillRecords.length,
  };
}

export async function getAllSkillsCompletionMap(
  role: string
): Promise<Map<string, { passed: boolean; attempts: number }>> {
  const records = await getAllCompletions();
  const roleRecords = records.filter((r) => r.role === role);
  
  const completionMap = new Map<string, { passed: boolean; attempts: number }>();
  
  for (const record of roleRecords) {
    const existing = completionMap.get(record.skillId);
    if (!existing) {
      completionMap.set(record.skillId, {
        passed: record.passed,
        attempts: 1,
      });
    } else {
      completionMap.set(record.skillId, {
        passed: existing.passed || record.passed,
        attempts: existing.attempts + 1,
      });
    }
  }
  
  return completionMap;
}

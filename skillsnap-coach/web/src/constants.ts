import type { DemoSkill } from './types';

export const DEMO_SKILLS: DemoSkill[] = [
  { id: 'LADDER_001', label: 'Ladder Setup Quick Safety Check', role: 'construction' },
  { id: 'PPE_001', label: 'PPE Check Reminder', role: 'construction' },
  { id: 'SHELF_FIFO_001', label: 'Restock with FIFO Rotation', role: 'retail' },
  { id: 'SHELF_FACE_001', label: 'Front-Facing and Tidy Shelf', role: 'retail' },
  { id: 'HAND_HYGIENE_001', label: 'Hand Hygiene Reminder', role: 'healthline' },
  { id: 'PPE_DONDOFF_001', label: 'PPE Don/Doff Reminder', role: 'healthline' },
];

export const API_BASE_URL = '/api';

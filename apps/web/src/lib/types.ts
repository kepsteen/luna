// ===== PawsCalm Data Models =====
// Based on PRD Section 5.2

export interface Sound {
  id: string; // UUID
  name: string;
  category: SoundCategory;
  emoji: string;
  dateAdded: string; // ISO 8601
  audioUrl: string; // URL to audio file on server
  duration: number; // in seconds
}

export type SoundCategory =
  | 'Fireworks'
  | 'Thunder/Storms'
  | 'Household'
  | 'Traffic'
  | 'Animals'
  | 'People/Crowds'
  | 'Construction'
  | 'Custom';

export const SOUND_CATEGORIES: SoundCategory[] = [
  'Fireworks',
  'Thunder/Storms',
  'Household',
  'Traffic',
  'Animals',
  'People/Crowds',
  'Construction',
  'Custom',
];

export const CATEGORY_EMOJI_DEFAULTS: Record<SoundCategory, string> = {
  Fireworks: '🎆',
  'Thunder/Storms': '⛈️',
  Household: '🏠',
  Traffic: '🚗',
  Animals: '🐕',
  'People/Crowds': '👥',
  Construction: '🏗️',
  Custom: '🔊',
};

export type SessionStatus = 'completed' | 'ended_early' | 'retry_scheduled';

export interface Session {
  id: string; // UUID
  soundId: string;
  soundName: string; // denormalized for display
  sessionNumber: number; // for this specific sound
  timestamp: string; // ISO 8601
  plannedVolume: number; // 0-100
  actualVolume: number; // 0-100 (final volume used)
  durationCompleted: number; // in minutes
  fullSessionCompleted: boolean;
  behavioralNotes: string;
  status: SessionStatus;
}

export type ProgressionStrategy = 'conservative' | 'moderate';

export interface TrainingPlan {
  soundId: string;
  currentSessionNumber: number;
  currentVolumeLevel: number; // 0-100
  progressionStrategy: ProgressionStrategy;
  sessionsAtCurrentLevel: number;
  sessionsRequiredToProgress: number; // Default: 3
  lastSessionDate: string; // ISO 8601
  retryScheduled: boolean; // Whether next session is a retry
}

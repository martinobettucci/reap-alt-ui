export type ProjectStatus = 'processing' | 'completed' | 'failed' | 'cancelled';
export type ProjectType = 'clipping' | 'captions' | 'reframe' | 'dubbing';
export type ProjectSource = 'youtube' | 'user_upload' | 'external';

export interface ProjectSummary {
  id: string;
  title: string;
  thumbnail: string | null;
  billedDuration: number | null;
  status: ProjectStatus;
  projectType: ProjectType;
  source: ProjectSource;
  genre: string | null;
  topics?: string[];
  clipDurations?: Array<{ min: number; max: number } | Record<string, unknown>>;
  selectedStart?: number | null;
  selectedEnd?: number | null;
  reframeClips?: boolean;
  exportResolution?: number | null;
  exportOrientation?: string | null;
  captionsPreset?: string | null;
  enableCaptions?: boolean;
  enableEmojies?: boolean;
  enableEmojis?: boolean;
  enableHighlights?: boolean;
  language?: string | null;
  dubbingLanguage?: string | null;
  translateTranscription?: boolean | null;
  translationLanguages?: string[] | null;
  metadata?: Record<string, unknown> | null;
  urls?: Record<string, string | null> | null;
  createdAt: number;
  updatedAt: number;
}

export interface ProjectsResponse {
  projects: ProjectSummary[];
  currentPage: number;
  totalPages: number;
  totalProjects: number;
}

export interface ProjectDetails extends ProjectSummary {
  topics: string[];
  clipDurations: Array<{ min: number; max: number } | Record<string, unknown>>;
  selectedStart: number | null;
  selectedEnd: number | null;
  reframeClips: boolean;
  exportResolution: number | null;
  exportOrientation: string | null;
  captionsPreset: string | null;
  enableCaptions: boolean;
  enableEmojies: boolean;
  enableEmojis?: boolean;
  enableHighlights: boolean;
  language: string | null;
  dubbingLanguage: string | null;
  translateTranscription: boolean | null;
  translationLanguages: string[] | null;
  metadata: Record<string, unknown> | null;
  urls: Record<string, string | null> | null;
  sourceVideo?: string | null;
  videoFile?: string | null;
}

export interface ProjectStatusResponse {
  projectId: string;
  projectType: ProjectType;
  source: ProjectSource;
  status: ProjectStatus;
}

export interface ProjectClipsResponse {
  clips: ProjectClip[];
  currentPage: number;
  totalPages: number;
  totalClips: number;
}

export interface ProjectClip {
  id: string;
  projectId: string;
  clipUrl: string;
  clipWithCaptionsUrl?: string | null;
  startTime: number;
  endTime: number;
  duration: number;
  topic: string | null;
  title: string | null;
  caption: string | null;
  language: string | null;
  translateTranscription: boolean | null;
  translationLanguages: string[] | null;
  viralityScore: number | null;
  reframeClips: boolean | null;
  exportResolution: number | null;
  exportOrientation: string | null;
  captionsPreset: string | null;
  enableCaptions: boolean | null;
  enableEmojies: boolean | null;
  enableEmojis?: boolean | null;
  enableHighlights: boolean | null;
  metadata: Record<string, unknown> | null;
  createdAt: number;
  updatedAt: number;
}

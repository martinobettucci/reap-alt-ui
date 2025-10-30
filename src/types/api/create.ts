export interface CreateClipsRequest {
  uploadId?: string;
  sourceUrl?: string;
  genre?: string;
  exportOrientation?: 'landscape' | 'portrait' | 'square';
  exportResolution?: number;
  reframeClips?: boolean;
  captionsPreset?: string | null;
  enableEmojies?: boolean;
  enableHighlights?: boolean;
  language?: string;
  translationLanguage?: string | null;
  selectedStart?: number | null;
  selectedEnd?: number | null;
}

export interface CreateClipsResponse {
  id: string;
  status: string;
  projectType: string;
}

export interface CreateReframeRequest {
  uploadId: string;
  genre?: string;
  orientation?: 'portrait' | 'square';
  disableAutoSplit?: boolean;
}

export interface CreateReframeResponse {
  id: string;
  status: string;
  projectType: string;
}

export interface CreateDubbingRequest {
  uploadId: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface CreateDubbingResponse {
  id: string;
  status: string;
  projectType: string;
}

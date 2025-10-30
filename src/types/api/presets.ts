export interface PresetSummary {
  id: string;
  name: string;
  source: string | null;
}

export interface PresetsResponse {
  presets: PresetSummary[];
  currentPage: number;
  totalPages: number;
  totalPresets: number;
}

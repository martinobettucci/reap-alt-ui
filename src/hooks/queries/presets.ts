import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useApiClient } from '../useApiClient';
import { PresetSummary, PresetsResponse } from '../../types';

const FAVORITES_STORAGE_KEY = 'reap_preset_favorites';

const readFavorites = (): string[] => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to read preset favorites', error);
    return [];
  }
};

const writeFavorites = (favorites: string[]) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  } catch (error) {
    console.error('Failed to persist preset favorites', error);
  }
};

export interface UsePresetsQueryOptions {
  page: number;
  pageSize: number;
  search?: string;
}

export const usePresetsQuery = ({ page, pageSize, search = '' }: UsePresetsQueryOptions) => {
  const { client, apiKey } = useApiClient();

  const query = useQuery({
    queryKey: ['presets', page, pageSize, search],
    enabled: Boolean(apiKey),
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize)
      });
      if (search.trim()) {
        params.set('search', search.trim());
      }
      return client.get<PresetsResponse>(`/get-all-presets?${params.toString()}`);
    },
    staleTime: 60_000
  });

  return query;
};

export const usePresetFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>(() => readFavorites());

  useEffect(() => {
    writeFavorites(favorites);
  }, [favorites]);

  const toggleFavorite = (presetId: string) => {
    setFavorites((prev) =>
      prev.includes(presetId) ? prev.filter((id) => id !== presetId) : [...prev, presetId]
    );
  };

  const isFavorite = useMemo(() => {
    const favoritesSet = new Set(favorites);
    return (presetId: string) => favoritesSet.has(presetId);
  }, [favorites]);

  return {
    favorites,
    isFavorite,
    toggleFavorite
  };
};

export const filterPresets = (presets: PresetSummary[], favoritesOnly: boolean, isFavorite: (id: string) => boolean, search: string) => {
  const normalizedSearch = search.trim().toLowerCase();

  return presets.filter((preset) => {
    if (favoritesOnly && !isFavorite(preset.id)) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    return (
      preset.name.toLowerCase().includes(normalizedSearch) ||
      (preset.source ?? '').toLowerCase().includes(normalizedSearch)
    );
  });
};

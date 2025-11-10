export type PreferredOrientation = 'landscape' | 'portrait' | 'square';

export interface UserPreferences {
  preferredClipLanguage: string;
  preferredClipTranslationLanguage: string;
  preferredDubbingSourceLanguage: string;
  preferredDubbingTargetLanguage: string;
  preferredCaptionPreset: string | null;
  preferredExportResolution: number;
  preferredExportOrientation: PreferredOrientation;
  preferredEmojisEnabled: boolean;
  preferredHighlightsEnabled: boolean;
  updatedAt: number;
}

const STORAGE_KEY = 'reap-user-preferences';
const CHANGE_EVENT = 'reap-user-preferences-change';

const DEFAULT_PREFERENCES: UserPreferences = {
  preferredClipLanguage: 'en',
  preferredClipTranslationLanguage: 'en',
  preferredDubbingSourceLanguage: 'en-US',
  preferredDubbingTargetLanguage: 'es-ES',
  preferredCaptionPreset: null,
  preferredExportResolution: 1080,
  preferredExportOrientation: 'landscape',
  preferredEmojisEnabled: false,
  preferredHighlightsEnabled: false,
  updatedAt: 0
};

const defaultPreferences = (): UserPreferences => ({ ...DEFAULT_PREFERENCES });

export const getDefaultUserPreferences = (): UserPreferences => defaultPreferences();

const getStorage = (): Storage | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch (error) {
    console.warn('Local storage is unavailable.', error);
    return null;
  }
};

const getLegacyStorage = (): Storage | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.sessionStorage;
  } catch (error) {
    return null;
  }
};

const safeParse = (raw: string | null): UserPreferences => {
  if (!raw) {
    return defaultPreferences();
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return defaultPreferences();
    }

    const legacyLanguage =
      typeof parsed.preferredLanguage === 'string' && parsed.preferredLanguage.trim()
        ? parsed.preferredLanguage
        : undefined;

    const parseString = (value: unknown): string | undefined =>
      typeof value === 'string' && value.trim() ? value : undefined;

    const clipLanguage =
      parseString(parsed.preferredClipLanguage) ??
      legacyLanguage ??
      DEFAULT_PREFERENCES.preferredClipLanguage;
    const clipTranslationLanguage =
      parseString(parsed.preferredClipTranslationLanguage) ??
      legacyLanguage ??
      DEFAULT_PREFERENCES.preferredClipTranslationLanguage;
    const dubbingSourceLanguage =
      parseString(parsed.preferredDubbingSourceLanguage) ??
      legacyLanguage ??
      DEFAULT_PREFERENCES.preferredDubbingSourceLanguage;
    const dubbingTargetLanguage =
      parseString(parsed.preferredDubbingTargetLanguage) ??
      DEFAULT_PREFERENCES.preferredDubbingTargetLanguage;

    const maybeOrientation = parsed.preferredExportOrientation;
    const normalizedOrientation =
      maybeOrientation === 'portrait' || maybeOrientation === 'square' || maybeOrientation === 'landscape'
        ? maybeOrientation
        : DEFAULT_PREFERENCES.preferredExportOrientation;

    return {
      preferredClipLanguage: clipLanguage,
      preferredClipTranslationLanguage: clipTranslationLanguage,
      preferredDubbingSourceLanguage: dubbingSourceLanguage,
      preferredDubbingTargetLanguage: dubbingTargetLanguage,
      preferredCaptionPreset:
        typeof parsed.preferredCaptionPreset === 'string' && parsed.preferredCaptionPreset
          ? parsed.preferredCaptionPreset
          : null,
      preferredExportResolution:
        typeof parsed.preferredExportResolution === 'number' &&
        !Number.isNaN(parsed.preferredExportResolution)
          ? parsed.preferredExportResolution
          : DEFAULT_PREFERENCES.preferredExportResolution,
      preferredExportOrientation: normalizedOrientation,
      preferredEmojisEnabled:
        typeof parsed.preferredEmojisEnabled === 'boolean'
          ? parsed.preferredEmojisEnabled
          : DEFAULT_PREFERENCES.preferredEmojisEnabled,
      preferredHighlightsEnabled:
        typeof parsed.preferredHighlightsEnabled === 'boolean'
          ? parsed.preferredHighlightsEnabled
          : DEFAULT_PREFERENCES.preferredHighlightsEnabled,
      updatedAt:
        typeof parsed.updatedAt === 'number' && !Number.isNaN(parsed.updatedAt)
          ? parsed.updatedAt
          : DEFAULT_PREFERENCES.updatedAt
    };
  } catch (error) {
    console.warn('Failed to parse user preferences from sessionStorage.', error);
    return defaultPreferences();
  }
};

const writeToStorage = (preferences: UserPreferences) => {
  const storage = getStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.warn('Failed to persist user preferences to sessionStorage.', error);
  }
};

const notifyChange = () => {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

let preferencesCache: UserPreferences | null = null;

const loadPreferences = (): UserPreferences => {
  const storage = getStorage();
  const legacyStorage = getLegacyStorage();

  if (storage) {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      return safeParse(raw);
    }
  }

  if (legacyStorage) {
    const legacyRaw = legacyStorage.getItem(STORAGE_KEY);
    if (legacyRaw) {
      const parsed = safeParse(legacyRaw);
      try {
        storage?.setItem(STORAGE_KEY, JSON.stringify(parsed));
        legacyStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        console.warn('Failed to migrate preferences from sessionStorage.', error);
      }
      return parsed;
    }
  }

  return defaultPreferences();
};

const persistPreferences = (next: UserPreferences, { notify } = { notify: true }) => {
  preferencesCache = next;
  writeToStorage(next);
  if (notify) {
    notifyChange();
  }
};

export const getUserPreferencesSnapshot = (): UserPreferences => {
  if (!preferencesCache) {
    preferencesCache = loadPreferences();
  }
  return preferencesCache;
};

export const setUserPreferences = (preferences: UserPreferences) => {
  const next: UserPreferences = { ...preferences, updatedAt: Date.now() };
  persistPreferences(next);
};

export const updateUserPreferences = (
  updater: (previous: UserPreferences) => UserPreferences
) => {
  const previous = getUserPreferencesSnapshot();
  const next = updater(previous);
  setUserPreferences(next);
};

export const mergeUserPreferences = (updates: Partial<UserPreferences>) => {
  updateUserPreferences((previous) => ({
    ...previous,
    ...updates
  }));
};

export const resetUserPreferences = () => {
  const defaults = defaultPreferences();
  persistPreferences({ ...defaults, updatedAt: Date.now() });
};

export const subscribeToUserPreferencesChange = (callback: () => void) => {
  if (typeof window === 'undefined') {
    return () => {
      /* noop */
    };
  }

  const listener = () => {
    callback();
  };

  window.addEventListener(CHANGE_EVENT, listener);

  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
  };
};

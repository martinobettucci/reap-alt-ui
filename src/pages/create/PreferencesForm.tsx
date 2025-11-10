import React, { useEffect, useMemo, useState } from 'react';
import Button from '../../components/common/Button';
import {
  useDubbingLanguagesQuery,
  useNotify,
  usePresetsQuery,
  useTranslationLanguagesQuery,
  useUserPreferences
} from '../../hooks';
import { UserPreferences } from '../../storage/preferencesStore';

interface PreferencesFormState {
  preferredClipLanguage: string;
  preferredClipTranslationLanguage: string;
  preferredDubbingSourceLanguage: string;
  preferredDubbingTargetLanguage: string;
  preferredCaptionPreset: string;
  preferredExportResolution: number;
  preferredExportOrientation: UserPreferences['preferredExportOrientation'];
  preferredEmojisEnabled: boolean;
  preferredHighlightsEnabled: boolean;
}

const resolutionOptions = [720, 1080, 1440, 2160];
const orientationOptions: Array<{ value: UserPreferences['preferredExportOrientation']; label: string }> =
  [
    { value: 'landscape', label: 'Landscape (16:9)' },
    { value: 'portrait', label: 'Portrait (9:16)' },
    { value: 'square', label: 'Square (1:1)' }
  ];

const toCaptionPresetValue = (value: string | null) => value ?? '';

const PreferencesForm: React.FC = () => {
  const { preferences, updatePreferences, resetPreferences } = useUserPreferences();
  const presetsQuery = usePresetsQuery({ page: 1, pageSize: 100 });
  const dubbingLanguagesQuery = useDubbingLanguagesQuery();
  const translationLanguagesQuery = useTranslationLanguagesQuery();
  const { success, info } = useNotify();

  const [formState, setFormState] = useState<PreferencesFormState>(() => ({
    preferredClipLanguage: preferences.preferredClipLanguage,
    preferredClipTranslationLanguage: preferences.preferredClipTranslationLanguage,
    preferredDubbingSourceLanguage: preferences.preferredDubbingSourceLanguage,
    preferredDubbingTargetLanguage: preferences.preferredDubbingTargetLanguage,
    preferredCaptionPreset: toCaptionPresetValue(preferences.preferredCaptionPreset),
    preferredExportResolution: preferences.preferredExportResolution,
    preferredExportOrientation: preferences.preferredExportOrientation,
    preferredEmojisEnabled: preferences.preferredEmojisEnabled,
    preferredHighlightsEnabled: preferences.preferredHighlightsEnabled
  }));

  useEffect(() => {
    setFormState({
      preferredClipLanguage: preferences.preferredClipLanguage,
      preferredClipTranslationLanguage: preferences.preferredClipTranslationLanguage,
      preferredDubbingSourceLanguage: preferences.preferredDubbingSourceLanguage,
      preferredDubbingTargetLanguage: preferences.preferredDubbingTargetLanguage,
      preferredCaptionPreset: toCaptionPresetValue(preferences.preferredCaptionPreset),
      preferredExportResolution: preferences.preferredExportResolution,
      preferredExportOrientation: preferences.preferredExportOrientation,
      preferredEmojisEnabled: preferences.preferredEmojisEnabled,
      preferredHighlightsEnabled: preferences.preferredHighlightsEnabled
    });
  }, [preferences]);

  const clipLanguageOptions = useMemo(() => {
    if (translationLanguagesQuery.isError || !translationLanguagesQuery.sourceLanguages.length) {
      return [];
    }
    return translationLanguagesQuery.sourceLanguages.map((language) => ({
      value: language.code,
      label: `${language.name} (${language.code})`
    }));
  }, [translationLanguagesQuery.isError, translationLanguagesQuery.sourceLanguages]);

  const clipTranslationOptions = useMemo(() => {
    if (translationLanguagesQuery.isError || !translationLanguagesQuery.targetLanguages.length) {
      return [];
    }
    return translationLanguagesQuery.targetLanguages.map((language) => ({
      value: language.code,
      label: `${language.name} (${language.code})`
    }));
  }, [translationLanguagesQuery.isError, translationLanguagesQuery.targetLanguages]);

  const dubbingLanguageOptions = useMemo(() => {
    if (dubbingLanguagesQuery.isError || !dubbingLanguagesQuery.sourceLanguages.length) {
      return [];
    }
    return dubbingLanguagesQuery.sourceLanguages.map((language) => ({
      value: language.code,
      label: `${language.name} (${language.code})`
    }));
  }, [dubbingLanguagesQuery.isError, dubbingLanguagesQuery.sourceLanguages]);

  const dubbingTargetOptions = useMemo(() => {
    if (dubbingLanguagesQuery.isError || !dubbingLanguagesQuery.targetLanguages.length) {
      return [];
    }
    return dubbingLanguagesQuery.targetLanguages.map((language) => ({
      value: language.code,
      label: `${language.name} (${language.code})`
    }));
  }, [dubbingLanguagesQuery.isError, dubbingLanguagesQuery.targetLanguages]);

  const captionPresetOptions = useMemo(() => {
    return (presetsQuery.data?.data.presets ?? []).map((preset) => ({
      value: preset.id,
      label: preset.name
    }));
  }, [presetsQuery.data?.data.presets]);

  const handleChange = <K extends keyof PreferencesFormState>(
    key: K,
    value: PreferencesFormState[K]
  ) => {
    setFormState((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updatePreferences({
      preferredClipLanguage: formState.preferredClipLanguage,
      preferredClipTranslationLanguage: formState.preferredClipTranslationLanguage,
      preferredDubbingSourceLanguage: formState.preferredDubbingSourceLanguage,
      preferredDubbingTargetLanguage: formState.preferredDubbingTargetLanguage,
      preferredCaptionPreset: formState.preferredCaptionPreset
        ? formState.preferredCaptionPreset
        : null,
      preferredExportResolution: formState.preferredExportResolution,
      preferredExportOrientation: formState.preferredExportOrientation,
      preferredEmojisEnabled: formState.preferredEmojisEnabled,
      preferredHighlightsEnabled: formState.preferredHighlightsEnabled
    });
    success('Preferences saved', 'New projects will default to your selections.');
  };

  const handleReset = () => {
    resetPreferences();
    info('Preferences reset', 'Defaults restored for upcoming projects.');
  };

  const usingClipDropdown = Boolean(clipLanguageOptions.length);
  const usingClipTranslationDropdown = Boolean(clipTranslationOptions.length);
  const usingDubbingDropdown = Boolean(dubbingLanguageOptions.length);
  const usingDubbingTargetDropdown = Boolean(dubbingTargetOptions.length);

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="grid gap-4 border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-2">
        <fieldset className="space-y-3 md:col-span-2">
          <legend className="text-sm font-semibold text-slate-100">
            Clip language preference
          </legend>
          <label className="text-sm text-slate-200">
            Default clip language
            {usingClipDropdown ? (
              <select
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                value={formState.preferredClipLanguage}
                onChange={(event) => handleChange('preferredClipLanguage', event.target.value)}
                disabled={translationLanguagesQuery.isLoading && clipLanguageOptions.length === 0}
              >
                <option value="">Select language</option>
                {clipLanguageOptions.map((language) => (
                  <option key={language.value} value={language.value}>
                    {language.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                value={formState.preferredClipLanguage}
                onChange={(event) => handleChange('preferredClipLanguage', event.target.value)}
                placeholder="en"
              />
            )}
            {translationLanguagesQuery.isError && (
              <p className="mt-1 text-xs text-amber-300">
                Unable to load clip languages automatically. Enter a language code manually.
              </p>
            )}
          </label>
          <label className="text-sm text-slate-200">
            Preferred clip translation language
            {usingClipTranslationDropdown ? (
              <select
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                value={formState.preferredClipTranslationLanguage}
                onChange={(event) =>
                  handleChange('preferredClipTranslationLanguage', event.target.value)
                }
                disabled={translationLanguagesQuery.isLoading && clipTranslationOptions.length === 0}
              >
                <option value="">Select translation language</option>
                {clipTranslationOptions.map((language) => (
                  <option key={language.value} value={language.value}>
                    {language.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                value={formState.preferredClipTranslationLanguage}
                onChange={(event) =>
                  handleChange('preferredClipTranslationLanguage', event.target.value)
                }
                placeholder="en"
              />
            )}
            {translationLanguagesQuery.isError && (
              <p className="mt-1 text-xs text-amber-300">
                Unable to load translation languages automatically. Enter a language code manually.
              </p>
            )}
          </label>
        </fieldset>

        <fieldset className="space-y-3 md:col-span-2">
          <legend className="text-sm font-semibold text-slate-100">
            Dubbing language preference
          </legend>
          <label className="text-sm text-slate-200">
            Default dubbing source language
            {usingDubbingDropdown ? (
              <select
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                value={formState.preferredDubbingSourceLanguage}
                onChange={(event) =>
                  handleChange('preferredDubbingSourceLanguage', event.target.value)
                }
                disabled={dubbingLanguagesQuery.isLoading && dubbingLanguageOptions.length === 0}
              >
                <option value="">Select language</option>
                {dubbingLanguageOptions.map((language) => (
                  <option key={language.value} value={language.value}>
                    {language.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                value={formState.preferredDubbingSourceLanguage}
                onChange={(event) =>
                  handleChange('preferredDubbingSourceLanguage', event.target.value)
                }
                placeholder="en-US"
              />
            )}
            {dubbingLanguagesQuery.isError && (
              <p className="mt-1 text-xs text-amber-300">
                Unable to load dubbing languages automatically. Enter a language code manually.
              </p>
            )}
          </label>
          <label className="text-sm text-slate-200">
            Preferred dubbing target language
            {usingDubbingTargetDropdown ? (
              <select
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
                value={formState.preferredDubbingTargetLanguage}
                onChange={(event) =>
                  handleChange('preferredDubbingTargetLanguage', event.target.value)
                }
                disabled={dubbingLanguagesQuery.isLoading && dubbingTargetOptions.length === 0}
              >
                <option value="">Select target language</option>
                {dubbingTargetOptions.map((language) => (
                  <option key={language.value} value={language.value}>
                    {language.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
                value={formState.preferredDubbingTargetLanguage}
                onChange={(event) =>
                  handleChange('preferredDubbingTargetLanguage', event.target.value)
                }
                placeholder="es-ES"
              />
            )}
            {dubbingLanguagesQuery.isError && (
              <p className="mt-1 text-xs text-amber-300">
                Unable to load dubbing target languages automatically. Enter a language code manually.
              </p>
            )}
          </label>
        </fieldset>

        <label className="text-sm text-slate-200">
          Preferred caption preset
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
            value={formState.preferredCaptionPreset}
            onChange={(event) => handleChange('preferredCaptionPreset', event.target.value)}
            disabled={presetsQuery.isLoading && captionPresetOptions.length === 0}
          >
            <option value="">No default</option>
            {captionPresetOptions.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm text-slate-200">
          Preferred export resolution
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
            value={formState.preferredExportResolution}
            onChange={(event) =>
              handleChange('preferredExportResolution', Number(event.target.value))
            }
          >
            {resolutionOptions.map((resolution) => (
              <option key={resolution} value={resolution}>
                {resolution}p
              </option>
            ))}
            {!resolutionOptions.includes(formState.preferredExportResolution) && (
              <option value={formState.preferredExportResolution}>
                {formState.preferredExportResolution}p
              </option>
            )}
          </select>
        </label>

        <label className="text-sm text-slate-200">
          Preferred orientation
          <select
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-brand-500 focus:outline-none"
            value={formState.preferredExportOrientation}
            onChange={(event) =>
              handleChange(
                'preferredExportOrientation',
                event.target.value as UserPreferences['preferredExportOrientation']
              )
            }
          >
            {orientationOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="space-y-2 text-sm text-slate-200">
          <legend className="font-medium text-slate-100">Clip enhancements</legend>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formState.preferredEmojisEnabled}
              onChange={(event) => handleChange('preferredEmojisEnabled', event.target.checked)}
            />
            Enable emojis by default
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formState.preferredHighlightsEnabled}
              onChange={(event) =>
                handleChange('preferredHighlightsEnabled', event.target.checked)
              }
            />
            Enable highlights by default
          </label>
        </fieldset>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Save preferences</Button>
        <Button type="button" variant="ghost" onClick={handleReset}>
          Reset to defaults
        </Button>
        <p className="text-xs text-slate-500">
          Stored in session storage and applied automatically when creating new projects.
        </p>
      </div>
    </form>
  );
};

export default PreferencesForm;

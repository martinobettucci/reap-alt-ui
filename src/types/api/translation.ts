export interface TranslationLanguage {
  code: string;
  name: string;
}

export interface TranslationLanguagesResponse {
  sourceLanguages: TranslationLanguage[];
  targetLanguages: TranslationLanguage[];
}

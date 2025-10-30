export interface DubbingLanguage {
  code: string;
  name: string;
}

export interface DubbingLanguagesResponse {
  sourceLanguages: DubbingLanguage[];
  targetLanguages: DubbingLanguage[];
}


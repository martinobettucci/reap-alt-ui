import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApiClient } from '../useApiClient';
import { DubbingLanguagesResponse, DubbingLanguage } from '../../types';

const sortLanguages = (languages: DubbingLanguage[]) =>
  [...languages].sort((a, b) => a.name.localeCompare(b.name));

export const useDubbingLanguagesQuery = () => {
  const { client, apiKey } = useApiClient();

  const queryResult = useQuery({
    queryKey: ['dubbing-languages'],
    enabled: Boolean(apiKey),
    staleTime: 6 * 60 * 60 * 1000, // 6 hours
    queryFn: async () => client.get<DubbingLanguagesResponse>('/get-dubbing-languages')
  });

  const sourceLanguages = useMemo(() => {
    return queryResult.data?.data?.sourceLanguages
      ? sortLanguages(queryResult.data.data.sourceLanguages)
      : [];
  }, [queryResult.data]);

  const targetLanguages = useMemo(() => {
    return queryResult.data?.data?.targetLanguages
      ? sortLanguages(queryResult.data.data.targetLanguages)
      : [];
  }, [queryResult.data]);

  return {
    ...queryResult,
    sourceLanguages,
    targetLanguages
  };
};


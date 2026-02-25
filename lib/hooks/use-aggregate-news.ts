import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { companyService } from '@/lib/api/services/company';
import { NewsItem, NewsRecap } from '@/lib/types/company';

interface AggregateNewsResult {
  news: NewsItem[];
  recaps: NewsRecap[];
  isLoading: boolean;
  error: unknown;
}

export function useAggregateNews(ricosIds: string[]): AggregateNewsResult {
  const normalizedIds = useMemo(() => {
    const uniqueIds = Array.from(new Set(ricosIds.filter(Boolean)));
    return uniqueIds.sort();
  }, [ricosIds]);

  const newsQuery = useQuery({
    queryKey: ['aggregateNews', normalizedIds],
    queryFn: () => companyService.getNewsBulk(normalizedIds),
    enabled: normalizedIds.length > 0,
  });

  const recapsQuery = useQuery({
    queryKey: ['aggregateNewsRecaps', normalizedIds],
    queryFn: () => companyService.getNewsRecapsBulk(normalizedIds),
    enabled: normalizedIds.length > 0,
  });

  return {
    news: newsQuery.data ?? [],
    recaps: recapsQuery.data ?? [],
    isLoading: newsQuery.isLoading || recapsQuery.isLoading,
    error: newsQuery.error ?? recapsQuery.error,
  };
}

'use client';

import { useState } from 'react';
import { NewsItem } from '@/lib/types/company';
import { NewsCard } from './news-card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface NewsListProps {
  news: NewsItem[];
}

const TYPE_CONFIG = {
  GROUP: { label: 'Groupe' },
  CPY: { label: 'Entreprise' },
  PRI: { label: 'Secteur' },
  PAYS: { label: 'Pays' },
} as const;

export function NewsList({ news }: NewsListProps) {
  if (!news || news.length === 0) {
    return <div className="text-muted-foreground text-center p-4">No news available</div>;
  }

  const availableTypes = Array.from(new Set(news.map(n => n.SearchType))).sort();
  const [selectedTypes, setSelectedTypes] = useState<string[]>(availableTypes);

  const toggleType = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const filteredNews = news.filter(item => selectedTypes.includes(item.SearchType));
  const sortedNews = [...filteredNews].sort((a, b) => {
    const scoreA = Number.isFinite(a.score) ? a.score : Number.POSITIVE_INFINITY;
    const scoreB = Number.isFinite(b.score) ? b.score : Number.POSITIVE_INFINITY;

    if (scoreA !== scoreB) {
      return scoreA - scoreB;
    }

    const dateA = a.PublicationDate ? new Date(a.PublicationDate).getTime() : 0;
    const dateB = b.PublicationDate ? new Date(b.PublicationDate).getTime() : 0;
    return dateB - dateA;
  });

  return (
    <Card className="border h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">News</CardTitle>
          <div className="flex gap-1.5">
            {availableTypes.map(type => {
              const config = TYPE_CONFIG[type as keyof typeof TYPE_CONFIG];
              const isSelected = selectedTypes.includes(type);
              return (
                <Badge
                  key={type}
                  variant={isSelected ? 'default' : 'outline'}
                  className="cursor-pointer text-xs px-2 py-0.5"
                  onClick={() => toggleType(type)}
                >
                  {config.label}
                </Badge>
              );
            })}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-0 pb-3 overflow-auto">
        {sortedNews.length === 0 ? (
          <div className="text-muted-foreground text-center p-4 text-xs">No news for selected types</div>
        ) : (
          <ScrollArea className="h-full pr-3">
            <div className="space-y-1">
              {sortedNews.map((item, idx) => (
                <NewsCard 
                  key={`${item.RicosId}-${item.PublicationDate}-${idx}`} 
                  news={item} 
                  index={idx} 
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

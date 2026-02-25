'use client';

import { useState } from 'react';
import { NewsItem } from '@/lib/types/company';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import { formatDate, cn } from '@/lib/utils';

interface NewsCardProps {
  news: NewsItem;
  index: number;
}

const TYPE_CONFIG = {
  GROUP: { label: 'Groupe', variant: 'default' as const, border: 'border-l-primary', dot: 'bg-primary' },
  CPY: { label: 'Entreprise', variant: 'secondary' as const, border: 'border-l-secondary', dot: 'bg-secondary' },
  PRI: { label: 'Secteur', variant: 'destructive' as const, border: 'border-l-destructive', dot: 'bg-destructive' },
  PAYS: { label: 'Pays', variant: 'outline' as const, border: 'border-l-accent', dot: 'bg-accent' },
} as const;

export function NewsCard({ news, index }: NewsCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const config = TYPE_CONFIG[news.SearchType];
  const content = news.Extract || news.Description;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-l-2 border-l-primary">
        <CardContent className="px-3 py-0.5">
          <div className="flex items-center gap-1 mb-1">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {config.label} • {news.Value}
            </Badge>
            <span className="text-[10px] text-muted-foreground">{formatDate(news.PublicationDate)}</span>
          </div>
          <h3 className="font-semibold text-xs mb-1 leading-tight">{news.Title}</h3>
          <div className="relative">
            <div className={cn('text-[11px] leading-relaxed text-muted-foreground', !isOpen && 'line-clamp-2')}>
              {content}
            </div>
            {!isOpen && (
              <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-card to-transparent pointer-events-none" />
            )}
          </div>
          <CollapsibleTrigger className="text-[10px] font-semibold mt-1 text-primary hover:underline">
            {isOpen ? 'Voir moins' : 'Voir plus'}
          </CollapsibleTrigger>
        </CardContent>
      </Card>
    </Collapsible>
  );
}

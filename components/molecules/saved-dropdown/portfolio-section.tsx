"use client";

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { SavedItem } from '@/lib/providers/saved-companies-provider';
import { PortfolioCard } from './portfolio-card';

interface PortfolioSectionProps {
  title: string;
  items: SavedItem[];
  type: string;
  icon: React.ReactNode;
  onSelectItem: (item: SavedItem) => void;
  onDeleteItem: (item: SavedItem) => void;
}

export function PortfolioSection({ 
  title, 
  items, 
  type, 
  icon, 
  onSelectItem, 
  onDeleteItem 
}: PortfolioSectionProps) {
  if (items.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1 sticky top-0 bg-background/95 backdrop-blur-sm py-2 z-10">
        <div className="text-muted-foreground">{icon}</div>
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          {title}
        </h3>
        <Badge variant="outline" className="ml-auto text-xs">
          {items.length}
        </Badge>
      </div>
      <div className="grid gap-2">
        {items.map(item => (
          <PortfolioCard
            key={`${item.RicosId}-${item.Key}`}
            item={item}
            type={type}
            onSelect={onSelectItem}
            onDelete={onDeleteItem}
          />
        ))}
      </div>
    </div>
  );
}

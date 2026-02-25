"use client";

import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Users, TrendingUp, Trash2, Briefcase } from 'lucide-react';
import { SavedItem } from '@/lib/providers/saved-companies-provider';

interface PortfolioCardProps {
  item: SavedItem;
  type: string;
  onSelect: (item: SavedItem) => void;
  onDelete: (item: SavedItem) => void;
}

const TYPE_CONFIG = {
  company: {
    icon: Building2,
    label: 'Company',
    color: 'blue',
    bgClass: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    borderColor: '#3b82f6'
  },
  cph: {
    icon: Users,
    label: 'CPH Group',
    color: 'green',
    bgClass: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
    borderColor: '#10b981'
  },
  pri: {
    icon: TrendingUp,
    label: 'PRI Sector',
    color: 'amber',
    bgClass: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    borderColor: '#f59e0b'
  }
} as const;

export function PortfolioCard({ item, type, onSelect, onDelete }: PortfolioCardProps) {
  const config = TYPE_CONFIG[type as keyof typeof TYPE_CONFIG] || {
    icon: Briefcase,
    label: 'Item',
    color: 'gray',
    bgClass: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400',
    borderColor: '#6b7280'
  };

  const Icon = config.icon;
  const rawLabel = String(item.Label ?? '').trim();

  return (
    <Card 
      className="group relative overflow-hidden transition-all duration-200 hover:shadow-md hover:scale-[1.02] cursor-pointer border-l-4"
      style={{ borderLeftColor: config.borderColor }}
      onClick={() => onSelect(item)}
    >
      <div className="p-3">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 p-2 rounded-lg ${config.bgClass} transition-transform group-hover:scale-110`}>
            <Icon className="h-4 w-4" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 
              className="font-semibold text-sm mb-1.5 truncate group-hover:text-primary transition-colors" 
              title={rawLabel}
            >
              {rawLabel}
            </h3>
            <Badge 
              variant="secondary" 
              className="text-xs"
            >
              {config.label}
            </Badge>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => { 
              e.stopPropagation(); 
              onDelete(item);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-full"
            aria-label="Remove from portfolio"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Briefcase, ChevronRight, ChevronLeft } from 'lucide-react';

interface PortfolioButtonProps {
  itemCount: number;
  isOpen: boolean;
  onToggle: () => void;
}

export function PortfolioButton({ itemCount, isOpen, onToggle }: PortfolioButtonProps) {
  return (
    <Button
      onClick={onToggle}
      variant="ghost"
      className={`
        fixed top-1/2 -translate-y-1/2 z-50 transition-all duration-300
        ${isOpen ? 'left-[320px]' : 'left-0'}
        h-24 rounded-r-xl rounded-l-none shadow-lg
        bg-gradient-to-r from-blue-600 to-purple-600
        hover:from-blue-700 hover:to-purple-700
        text-white border-0
        flex flex-col items-center justify-center gap-1 px-2
      `}
      title={isOpen ? 'Close Portfolio' : 'Open Portfolio'}
    >
      <div className="flex items-center gap-1">
        <Briefcase className="h-5 w-5" />
        {itemCount > 0 && (
          <Badge 
            variant="secondary" 
            className="h-5 min-w-[20px] px-1 text-xs bg-white text-blue-600"
          >
            {itemCount}
          </Badge>
        )}
      </div>
      <span className="text-xs font-semibold">Portfolio</span>
      <div className="mt-1">
        {isOpen ? (
          <ChevronLeft className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </div>
    </Button>
  );
}

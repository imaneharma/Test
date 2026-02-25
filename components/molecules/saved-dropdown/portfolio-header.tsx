"use client";

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Briefcase, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PortfolioHeaderProps {
  itemCount: number;
  onClose: () => void;
}

export function PortfolioHeader({ itemCount, onClose }: PortfolioHeaderProps) {
  return (
    <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
      <Button
        onClick={onClose}
        variant="ghost"
        size="sm"
        className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full h-8 w-8 p-0"
        aria-label="Close portfolio"
      >
        <X className="h-4 w-4" />
      </Button>
      
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-white/20 rounded-lg">
          <Briefcase className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold">My Portfolio</h2>
      </div>
      
      <div className="flex items-center gap-2">
        <p className="text-sm text-blue-100">
          {itemCount === 0 
            ? 'No saved items yet' 
            : `${itemCount} saved ${itemCount === 1 ? 'item' : 'items'}`
          }
        </p>
        {itemCount > 0 && (
          <Badge variant="secondary" className="bg-white/20 text-white border-0">
            Active
          </Badge>
        )}
      </div>
    </div>
  );
}

"use client";

import React from 'react';
import { FolderOpen, Plus } from 'lucide-react';

export function PortfolioEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center h-full">
      <div className="relative mb-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30">
          <FolderOpen className="h-10 w-10 text-blue-600 dark:text-blue-400" />
        </div>
        <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full p-1.5">
          <Plus className="h-4 w-4 text-white" />
        </div>
      </div>
      
      <h3 className="text-lg font-semibold mb-2">Your portfolio is empty</h3>
      <p className="text-sm text-muted-foreground max-w-[240px] mb-4">
        Save companies, groups, or sectors to access them quickly from here
      </p>
      
      <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground max-w-[260px]">
        <strong>Tip:</strong> Click the save icon next to any company, CPH group, or PRI sector to add it to your portfolio
      </div>
    </div>
  );
}

"use client";

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { SavedItem } from '@/lib/providers/saved-companies-provider';
import { AlertTriangle } from 'lucide-react';

interface PortfolioDeleteDialogProps {
  open: boolean;
  item: SavedItem | null;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PortfolioDeleteDialog({ 
  open, 
  item, 
  loading, 
  onConfirm, 
  onCancel 
}: PortfolioDeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Remove from Portfolio
          </DialogTitle>
          <div className="pt-3 text-sm text-muted-foreground">
            Are you sure you want to remove{' '}
            <strong className="text-foreground">{item?.Label}</strong>{' '}
            from your portfolio?
          </div>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant="destructive"
            size="sm" 
            onClick={onConfirm} 
            disabled={loading}
          >
            {loading ? 'Removing...' : 'Remove'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

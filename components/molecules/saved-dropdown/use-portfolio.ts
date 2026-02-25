"use client";

import { useState, useMemo } from 'react';
import { useSavedCompanies, SavedItem } from '@/lib/providers/saved-companies-provider';

interface GroupedItems {
  companies: SavedItem[];
  cph: SavedItem[];
  pri: SavedItem[];
}

export function usePortfolio() {
  const { saved, remove } = useSavedCompanies();
  const [isOpen, setIsOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SavedItem | null>(null);

  const items = useMemo(() => {
    return [...saved].sort((a, b) => (a.Rank ?? 0) - (b.Rank ?? 0));
  }, [saved]);

  const groupedItems = useMemo<GroupedItems>(() => {
    const groups: GroupedItems = { companies: [], cph: [], pri: [] };
    items.forEach(item => {
      if (item.RicosId && typeof item.RicosId === 'string' && item.RicosId.includes('::')) {
        const [type] = item.RicosId.split('::');
        if (type === 'cph') groups.cph.push(item);
        else if (type === 'pri') groups.pri.push(item);
        else groups.companies.push(item);
      } else {
        groups.companies.push(item);
      }
    });
    return groups;
  }, [items]);

  const handleSelectItem = (item: SavedItem) => {
    const ricos = item.RicosId ?? `${item.Key}`;
    const [type, key] = (typeof ricos === 'string' && ricos.includes('::')) 
      ? ricos.split('::') 
      : ['company', String(item.Key)];
    
    const url = new URL(window.location.href);
    url.searchParams.set('savedType', type);
    url.searchParams.set('savedKey', key);
    window.history.pushState({}, '', url.toString());
    window.dispatchEvent(new CustomEvent('saved-selected', { detail: { type, key } }));
    setIsOpen(false);
  };

  const handleDeleteItem = (item: SavedItem) => {
    setPendingDelete(item);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setLoading(true);
    try {
      await remove(pendingDelete.Key);
      setDialogOpen(false);
      setPendingDelete(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelDelete = () => {
    setDialogOpen(false);
    setPendingDelete(null);
  };

  const toggleOpen = () => setIsOpen(prev => !prev);

  return {
    isOpen,
    items,
    groupedItems,
    dialogOpen,
    loading,
    pendingDelete,
    toggleOpen,
    handleSelectItem,
    handleDeleteItem,
    handleConfirmDelete,
    handleCancelDelete,
    setIsOpen,
  };
}

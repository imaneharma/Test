"use client";

import React, { useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Building2, Users, TrendingUp } from 'lucide-react';
import { PortfolioButton } from './portfolio-button';
import { PortfolioHeader } from './portfolio-header';
import { PortfolioEmptyState } from './portfolio-empty-state';
import { PortfolioSection } from './portfolio-section';
import { PortfolioDeleteDialog } from './portfolio-delete-dialog';
import { usePortfolio } from './use-portfolio';

export default function SavedDropdown() {
  const {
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
  } = usePortfolio();

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, setIsOpen]);

  return (
    <>
      {/* Floating Toggle Button */}
      <PortfolioButton 
        itemCount={items.length} 
        isOpen={isOpen} 
        onToggle={toggleOpen} 
      />

      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <div
        className={`
          fixed top-0 left-0 h-full w-[320px] bg-background border-r shadow-2xl z-40
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          <PortfolioHeader 
            itemCount={items.length} 
            onClose={() => setIsOpen(false)} 
          />

          {items.length === 0 ? (
            <PortfolioEmptyState />
          ) : (
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-6">
                <PortfolioSection
                  title="Companies"
                  items={groupedItems.companies}
                  type="company"
                  icon={<Building2 className="h-4 w-4" />}
                  onSelectItem={handleSelectItem}
                  onDeleteItem={handleDeleteItem}
                />
                <PortfolioSection
                  title="CPH Groups"
                  items={groupedItems.cph}
                  type="cph"
                  icon={<Users className="h-4 w-4" />}
                  onSelectItem={handleSelectItem}
                  onDeleteItem={handleDeleteItem}
                />
                <PortfolioSection
                  title="PRI Sectors"
                  items={groupedItems.pri}
                  type="pri"
                  icon={<TrendingUp className="h-4 w-4" />}
                  onSelectItem={handleSelectItem}
                  onDeleteItem={handleDeleteItem}
                />
              </div>
            </ScrollArea>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <PortfolioDeleteDialog
        open={dialogOpen}
        item={pendingDelete}
        loading={loading}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </>
  );
}

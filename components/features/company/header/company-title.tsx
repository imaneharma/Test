"use client";

import React from 'react';
import { Company } from '@/lib/types/company';
import { Card } from '@/components/ui/card';
import { useSavedCompanies } from '@/lib/providers/saved-companies-provider';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';

interface CompanyTitleProps {
  company: Company;
  onCPHClick?: (cphRef: string) => void;
  onPRIClick?: (priCode: string) => void;
}

export function CompanyTitle({ company, onCPHClick, onPRIClick }: CompanyTitleProps) {
  const name = company.LongName || 'Company Name';
  const companyId = company.CPY_Reference || company.ObjectId;
  const cphRef = company.CPH_Reference;
  const priCode = company.IndividualRisksPole_Code;
  const cphName = company.CPH_Name || company.GPE_ShortName;

  const handleCPHClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (cphRef && onCPHClick) {
      onCPHClick(cphRef);
    }
  };

  const handlePRIClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (priCode && onPRIClick) {
      onPRIClick(priCode);
    }
  };

  return ( 
    <Card className="text-center mb-2 p-0.5">
      <div className="py-0.5 px-1">
        <span className="text-2sm font-bold"> 
          {name} <span className="text-muted-foreground">({companyId})</span>
          {/* Save / Unsave control */}
          <SaveControl displayName={name} companyId={companyId} />
          {cphName && cphRef && (
            <>
              {' - '}
              <button
                onClick={handleCPHClick}
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 hover:underline cursor-pointer transition-colors"
              >
                {cphName}
              </button>
              <span className="text-muted-foreground"> ({cphRef})</span>
            </>
          )}
          {priCode && (
            <>
              {' - '}
              <button
                onClick={handlePRIClick}
                className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 hover:underline cursor-pointer transition-colors"
              >
                PRI {priCode}
              </button>
            </>
          )}
        </span>
      </div>
    </Card>
  );
}

function SaveControl({ displayName, companyId }: { displayName: string; companyId: string | number }) {
  const { saved, add, remove } = useSavedCompanies();
  const key = String(companyId);
  const label = String(displayName || companyId);
  const isSaved = saved.some(s => s.Key === key);

  const [loading, setLoading] = React.useState(false);
  const [status, setStatus] = React.useState<string | null>(null);

  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const handleConfirmRemove = async () => {
    setConfirmOpen(false);
    setLoading(true);
    try {
  await remove(String(companyId));
  toast.push({ message: `${label} removed`, type: 'info' });
      setStatus('Removed');
    } catch (err) {
      toast.push({ message: `Failed to remove ${label}`, type: 'error' });
      setStatus('Error');
      console.error(err);
    } finally {
      setLoading(false);
      setTimeout(() => setStatus(null), 2000);
    }
  };

  const handleAdd = async () => {
    setLoading(true);
    try {
  await add({ type: 'company', key: String(companyId), label });
  toast.push({ message: `${label} saved`, type: 'success' });
      setStatus('Saved');
    } catch (err) {
      toast.push({ message: `Failed to save ${label}`, type: 'error' });
      setStatus('Error');
      console.error(err);
    } finally {
      setLoading(false);
      setTimeout(() => setStatus(null), 2000);
    }
  };

  return (
    <span className="inline-flex items-center ml-2 gap-2">
      {isSaved ? (
        <>
          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="secondary"
                disabled={loading}
                className="bg-green-600 text-white hover:bg-green-700 border-green-700"
              >
                {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"/> : 'Saved'}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Remove saved item</DialogTitle>
                <div>Are you sure you want to remove <strong>{label}</strong> from your saved list?</div>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" size="sm" onClick={() => setConfirmOpen(false)}>Cancel</Button>
                <Button size="sm" onClick={handleConfirmRemove}>Remove</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <Button onClick={handleAdd} size="sm" variant="outline" disabled={loading}>{loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"/> : 'Save'}</Button>
      )}
      {status && <span className="text-xs text-muted-foreground">{status}</span>}
    </span>
  );
}

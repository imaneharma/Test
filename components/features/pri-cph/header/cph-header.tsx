"use client";

import React from 'react';
import { CompanyListItem } from '@/lib/types/pri-cph';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { useSavedCompanies } from '@/lib/providers/saved-companies-provider';

interface CPHHeaderProps {
  cphCode: string;
  cphName: string;
  companies: CompanyListItem[];
}

export function CPHHeader({ cphCode, cphName, companies }: CPHHeaderProps) {
  const firstCompany = companies[0];

  return (
    <div className="space-y-4">
      <div className="bg-[#31333F] text-white text-center py-3 px-8 rounded-xl shadow-lg">
        <div className="flex items-center justify-center gap-3">
          <h1 className="text-3xl font-bold">
            CPH {cphCode} - {cphName}
          </h1>
          <SaveControl displayName={`${cphName}`} companyId={cphCode} />
        </div>
      </div>

      {firstCompany && (
        <div className="bg-gray-50 rounded-lg shadow-md p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-[#3b3b98] font-bold text-xl mb-3">Company Info</h3>
              <div className="space-y-1 text-sm">
                <div>Name: <span className="font-semibold">{firstCompany.CPYLongName || firstCompany.ORG_NAME}</span></div>
                <div>Object ID: <span className="font-semibold">{firstCompany.ObjectId}</span></div>
                <div>CPY: <span className="font-semibold">{firstCompany.CPY}</span></div>
              </div>
            </div>

            <div>
              <h3 className="text-[#3b3b98] font-bold text-xl mb-3">Group Info</h3>
              <div className="space-y-1 text-sm">
                <div>CPH Reference: <span className="font-semibold">{firstCompany.CPH_Reference}</span></div>
                <div>Group Name: <span className="font-semibold">{firstCompany.GPE_ShortName}</span></div>
                <div>PRI: <span className="font-semibold">{firstCompany.PRI || 'N/A'}</span></div>
              </div>
            </div>

            <div>
              <h3 className="text-[#3b3b98] font-bold text-xl mb-3">Statistics</h3>
              <div className="space-y-1 text-sm">
                <div>Total Companies: <span className="font-semibold">{companies.length}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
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
  await add({ type: 'cph', key: String(companyId), label });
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
      {status && <span className="text-xs text-white/80">{status}</span>}
    </span>
  );
}

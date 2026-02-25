"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { PRIInfo, PRI_MAPPING } from '@/lib/types/pri-cph';
import { useSavedCompanies } from '@/lib/providers/saved-companies-provider';

interface PRIHeaderProps {
  priInfo: PRIInfo;
}

export function PRIHeader({ priInfo }: PRIHeaderProps) {
  const priCode = priInfo.IndividualRisksPole_Code;
  const priName = PRI_MAPPING[priCode]?.UK || 'Unknown';
  
  const formatDate = (dateString: string) => {
    if (!dateString || dateString === 'N/A') return 'N/A';
    return dateString.split('T')[0];
  };

  const revenuesMean = priInfo.company_count 
    ? priInfo.revenues_sum / priInfo.company_count 
    : 0;
  const revenuesFormatted = revenuesMean 
    ? `${(revenuesMean / 1000000).toFixed(1)} M€` 
    : 'N/A';

  return (
    <div className="space-y-4">
      <div className="bg-[#31333F] text-white text-center py-3 px-8 rounded-xl shadow-lg">
        <div className="flex items-center justify-center gap-3">
          <h1 className="text-3xl font-bold">
            PRI {priCode} - {priName}
          </h1>
          <SaveControl displayName={`${priName}`} companyId={priCode} />
        </div>
      </div>

      <Card className="bg-gray-50">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-[#3b3b98] font-bold text-xl mb-3">Ratings</h3>
              <div className="space-y-1 text-sm">
                <div>Final Rating: <span className="font-semibold">{priInfo.CPYInternalRatings_FinalInternalRating || 'N/A'}</span></div>
                <div>Oldest Rating: <span className="font-semibold">{formatDate(priInfo.oldest_rating)}</span></div>
                <div>Newest Rating: <span className="font-semibold">{formatDate(priInfo.newest_rating)}</span></div>
                <div>Cut Off: <span className="font-semibold">{priInfo.CutOff || 'N/A'}</span></div>
              </div>
            </div>

            <div>
              <h3 className="text-[#3b3b98] font-bold text-xl mb-3">Rates (%)</h3>
              <div className="space-y-1 text-sm">
                <div>EW Rate: <span className="font-semibold">{priInfo.EW_rate_pct.toFixed(1)}%</span></div>
                <div>USS Rate: <span className="font-semibold">{priInfo.USS_rate_pct.toFixed(1)}%</span></div>
                <div>Default Rate: <span className="font-semibold">{priInfo.Default_rate_pct.toFixed(1)}%</span></div>
                <div>Article 8 Rate: <span className="font-semibold">{priInfo.Article_8_rate_pct.toFixed(1)}%</span></div>
                <div>Not Flagged Rate: <span className="font-semibold">{priInfo.Not_Flagged_rate_pct.toFixed(1)}%</span></div>
              </div>
            </div>

            <div>
              <h3 className="text-[#3b3b98] font-bold text-xl mb-3">Financial</h3>
              <div className="space-y-1 text-sm">
                <div>Mean Revenues: <span className="font-semibold">{revenuesFormatted}</span></div>
                <div>Companies Count: <span className="font-semibold">{priInfo.company_count || 0}</span></div>
                <div>As of Date: <span className="font-semibold">{formatDate(priInfo.asofdate)}</span></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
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
  await add({ type: 'pri', key: String(companyId), label });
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

import { Company, EDAuditTrail } from '@/lib/types/company';

interface RatingsInfoProps {
  company: Company;
  auditTrail?: EDAuditTrail[];
}

function latestAudit(auditTrail?: EDAuditTrail[]) {
  if (!auditTrail || auditTrail.length === 0) return null;
  const sorted = [...auditTrail].sort((a, b) => {
    const da = a.AsOfDate ? Date.parse(a.AsOfDate) : 0;
    const db = b.AsOfDate ? Date.parse(b.AsOfDate) : 0;
    return db - da;
  });
  return sorted[0];
}

export function RatingsInfo({ company, auditTrail }: RatingsInfoProps) {
  const latest = latestAudit(auditTrail);

  // Prefer S&P rating from audit trail when available
  const spRating = latest?.SnP_Rating || company.External_Rating || 'N/A';
  const spDateRaw = latest?.SnP_rating_change_date || company.External_Rating_Date || '';
  const spDate = spDateRaw ? new Date(spDateRaw).toLocaleDateString() : '';

  const internalRating = company.CPYInternalRatings_FinalInternalRating || 'N/A';
  const internalDate = company.CPYInternalRatings_Date 
    ? new Date(company.CPYInternalRatings_Date).toLocaleDateString() 
    : '';

  return (
    <div className="max-w-[260px] mx-auto py-3">
      <div className="font-bold text-lg mb-3 text-center">Rating</div>
      <div className="flex gap-6">
        <div className="flex-1">
          <div className="font-semibold text-sm text-muted-foreground mb-2">External</div>
          <div className="flex items-end gap-1">
            <div className="flex flex-col">
              <span className="text-2xl font-bold">{spRating}</span>
              {spDate && (
                <span className="text-xs text-muted-foreground">S&P ({spDate})</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex-1">
          <div className="font-semibold text-sm text-muted-foreground mb-2">Internal</div>
          <div className="flex items-end gap-1">
            <span className="text-2xl font-bold">{internalRating}</span>
            {internalDate && (
              <span className="text-xs text-muted-foreground">({internalDate})</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

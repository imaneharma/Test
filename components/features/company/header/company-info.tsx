import { Company, EDAuditTrail, ESData } from '@/lib/types/company';

interface CompanyInfoProps {
  company: Company;
  auditTrail?: EDAuditTrail[];
  esData?: ESData[];
}

function latestAudit(auditTrail?: EDAuditTrail[]) {
  if (!auditTrail || auditTrail.length === 0) return null;
  // try to pick the most recent by AsOfDate if available
  const sorted = [...auditTrail].sort((a, b) => {
    const da = a.AsOfDate ? Date.parse(a.AsOfDate) : 0;
    const db = b.AsOfDate ? Date.parse(b.AsOfDate) : 0;
    return db - da;
  });
  return sorted[0];
}

export function CompanyInfo({ company, auditTrail }: CompanyInfoProps) {
  const latest = latestAudit(auditTrail);

  const ifrsSector = latest?.IFRS_stress_sector || 'N/A';
  const ifrsLevel = latest?.IFRS_stress_level || 'N/A';

  const snpOutlook = latest?.SnP_Outlook || 'N/A';
  const snpEcart = latest?.Ecart_SP || 'N/A';

  const moodysOutlook = latest?.Moodys_Outlook || 'N/A';
  const moodysEcart = latest?.Ecart_Moodys || 'N/A';

  const fitchOutlook = latest?.Fitch_Outlook || 'N/A';
  const fitchEcart = latest?.Ecart_Fitch || 'N/A';

  const parseNumber = (v?: string) => {
    if (!v) return NaN;
    const cleaned = String(v).replace(',', '.').replace(/[^\d.\-]/g, '');
    return parseFloat(cleaned);
  };

  const isNegativeOutlook = (val?: string) => {
    if (!val) return false;
    const n = parseNumber(val);
    if (!isNaN(n)) return n < 0;
    return String(val).trim().startsWith('-') || /neg/i.test(String(val));
  };

  const isHighGap = (val?: string) => {
    const n = parseNumber(val);
    return !isNaN(n) && n >= 2;
  };

  const isIFRSHigh = (val?: string) => {
    const n = parseNumber(val);
    return !isNaN(n) && n > 5;
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="font-bold text-primary text-lg mb-1">IFRS9</div>
        <div className="text-sm space-y-1">
          <div>IFRS Stress Sector : <span className="font-semibold">{ifrsSector}</span></div>
          <div>IFRS Stress Level : <span className={`${isIFRSHigh(ifrsLevel) ? 'font-bold text-destructive' : 'font-semibold'}`}>{ifrsLevel}</span></div>
        </div>
      </div>

      <div>
        <div className="font-bold text-primary text-lg mb-1">Outlooks (outlook / gap)</div>
        <div className="text-sm space-y-1">
          <div>
            S&P : <span className={`${isNegativeOutlook(snpOutlook) ? 'font-bold text-destructive' : 'font-semibold'}`}>{snpOutlook}</span>
            {' '} / {' '}
            <span className={`${isHighGap(snpEcart) ? 'font-bold text-destructive' : 'font-semibold'}`}>{snpEcart}</span>
          </div>
          <div>
            Moodys : <span className={`${isNegativeOutlook(moodysOutlook) ? 'font-bold text-destructive' : 'font-semibold'}`}>{moodysOutlook}</span>
            {' '} / {' '}
            <span className={`${isHighGap(moodysEcart) ? 'font-bold text-destructive' : 'font-semibold'}`}>{moodysEcart}</span>
          </div>
          <div>
            Fitch : <span className={`${isNegativeOutlook(fitchOutlook) ? 'font-bold text-destructive' : 'font-semibold'}`}>{fitchOutlook}</span>
            {' '} / {' '}
            <span className={`${isHighGap(fitchEcart) ? 'font-bold text-destructive' : 'font-semibold'}`}>{fitchEcart}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

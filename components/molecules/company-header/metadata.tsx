import { Company } from '@/lib/types/company';
import { StatBadge } from '@/components/atoms/stat-badge';

interface MetadataProps {
  company: Company;
}

export function Metadata({ company }: MetadataProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {company.Country && <StatBadge label="Country" value={company.Country} />}
      {company.Sector && <StatBadge label="Sector" value={company.Sector} />}
      {company.CPH_Name && (
        <StatBadge label="CPH" value={company.CPH_Name} variant="outline" />
      )}
    </div>
  );
}

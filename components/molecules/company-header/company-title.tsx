import { Company } from '@/lib/types/company';

interface CompanyTitleProps {
  company: Company;
}

export function CompanyTitle({ company }: CompanyTitleProps) {
  return (
    <div className="space-y-0.5">
      <h2 className="text-lg font-bold">{company.LongName}</h2>
      {company.ShortName && (
        <p className="text-xs text-muted-foreground">{company.ShortName}</p>
      )}
      <p className="text-[10px] text-muted-foreground">RICOS: {company.ObjectId}</p>
    </div>
  );
}

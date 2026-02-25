import { CompanyHeaderFull } from '@/components/features/company/header';
import { Company, EDAuditTrail, ESData } from '@/lib/types/company';

interface CompanyViewProps {
  company: Company;
  onCPHClick?: (cphRef: string) => void;
  onPRIClick?: (priCode: string) => void;
  auditTrail?: EDAuditTrail[];
  esData?: ESData[];
}

export function CompanyView({ company, onCPHClick, onPRIClick, auditTrail, esData }: CompanyViewProps) {
  return (
    <div>
      <CompanyHeaderFull company={company} onCPHClick={onCPHClick} onPRIClick={onPRIClick} auditTrail={auditTrail} esData={esData} />
    </div>
  );
}

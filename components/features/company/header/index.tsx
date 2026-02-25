import { Company, EDAuditTrail, ESData } from '@/lib/types/company';
import { Card } from '@/components/ui/card';
import { CompanyTitle } from './company-title';
import { CompanyInfo } from './company-info';
import { RatingsInfo } from './ratings-info';
import { StatusFlag } from './status-flag';
import { CountrySector } from './country-sector';

interface CompanyHeaderFullProps {
  company: Company;
  onCPHClick?: (cphRef: string) => void;
  onPRIClick?: (priCode: string) => void;
  auditTrail?: EDAuditTrail[];
  esData?: ESData[];
}

export function CompanyHeaderFull({ company, onCPHClick, onPRIClick, auditTrail, esData }: CompanyHeaderFullProps) {
  return (
    <div className="space-y-0.5">
      <CompanyTitle company={company} onCPHClick={onCPHClick} onPRIClick={onPRIClick} />
      <Card>
        <div className="p-6">
          <div className="grid grid-cols-3 gap-8">
            <div>
              <CompanyInfo company={company} auditTrail={auditTrail} esData={esData} />
            </div>
            <div className="space-y-4">
              <RatingsInfo company={company} auditTrail={auditTrail} />
              <StatusFlag company={company} />
            </div>
            <div>
              <CountrySector company={company} />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

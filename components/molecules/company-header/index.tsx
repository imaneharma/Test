import { Company } from '@/lib/types/company';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { CompanyTitle } from './company-title';
import { Metadata } from './metadata';
import { RatingInfo } from './rating-info';

interface CompanyHeaderProps {
  company: Company;
}

export function CompanyHeader({ company }: CompanyHeaderProps) {
  return (
    <Card>
      <CardHeader>
        <CompanyTitle company={company} />
      </CardHeader>
      <CardContent className="space-y-4">
        <Metadata company={company} />
        <RatingInfo company={company} />
      </CardContent>
    </Card>
  );
}

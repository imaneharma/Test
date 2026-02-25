import { EDCard } from '@/components/features/company/cards/ed-card';
import { EDAuditTrail } from '@/lib/types/company';

interface EDSectionProps {
  auditTrail: EDAuditTrail[];
  isLoading: boolean;
}

export function EDSection({ auditTrail, isLoading }: EDSectionProps) {
  if (isLoading) {
    return null;
  }

  return (
    <div className="flex-shrink-0">
      <EDCard data={auditTrail} />
    </div>
  );
}

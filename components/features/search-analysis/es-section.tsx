import { ESCard } from '@/components/features/company/cards/es-card';
import { ESData } from '@/lib/types/company';

interface ESSectionProps {
  esData: ESData[];
  isLoading: boolean;
}

export function ESSection({ esData, isLoading }: ESSectionProps) {
  if (isLoading) {
    return null;
  }

  return (
    <div className="flex-shrink-0">
      <ESCard data={esData} />
    </div>
  );
}

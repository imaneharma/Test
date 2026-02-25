import { Company } from '@/lib/types/company';
import { Badge } from '@/components/ui/badge';

interface StatusFlagProps {
  company: Company;
}

const FLAG_MAPPING: Record<string, { text: string; variant: 'default' | 'destructive' | 'secondary' | 'outline' | 'warning' | 'transparent' }> = {
  E: { text: 'Early Warning', variant: 'warning' },
  W: { text: 'USS', variant: 'destructive' },
  D: { text: 'Default', variant: 'destructive' },
  A: { text: 'Article 8', variant: 'outline' },
  '#': { text: '#', variant: 'transparent' },
};

export function StatusFlag({ company }: StatusFlagProps) {
  const internalFlag = company.CPYInternalRatings_DoubtfulAttribute || '#';
  const { text, variant } = FLAG_MAPPING[internalFlag] || FLAG_MAPPING['#'];

  return (
    <div className="text-center">
      <div className="font-semibold text-sm text-muted-foreground mb-3">
        Status flag (EW/USS/Default)
      </div>
      <Badge variant={variant} className="text-base px-4 py-1">
        {text}
      </Badge>
    </div>
  );
}

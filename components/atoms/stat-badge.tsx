import { Badge } from '@/components/ui/badge';

interface StatBadgeProps {
  label: string;
  value: string | number;
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
}

export function StatBadge({ label, value, variant = 'secondary' }: StatBadgeProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{label}:</span>
      <Badge variant={variant}>{value}</Badge>
    </div>
  );
}

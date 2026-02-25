import { formatRating } from '@/lib/utils/data-processors';

interface RatingDisplayProps {
  rating: string | undefined;
  date?: string | undefined;
  label: string;
}

export function RatingDisplay({ rating, date, label }: RatingDisplayProps) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className="text-lg font-semibold">{formatRating(rating)}</span>
        {date && (
          <span className="text-xs text-muted-foreground">({date})</span>
        )}
      </div>
    </div>
  );
}

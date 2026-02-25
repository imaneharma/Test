import { Company } from '@/lib/types/company';
import { RatingDisplay } from '@/components/atoms/rating-display';
import { formatDate } from '@/lib/utils/data-processors';

interface RatingInfoProps {
  company: Company;
}

export function RatingInfo({ company }: RatingInfoProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <RatingDisplay
        rating={company.Internal_Rating}
        date={formatDate(company.Internal_Rating_Date)}
        label="Internal Rating"
      />
      <RatingDisplay
        rating={company.External_Rating}
        date={formatDate(company.External_Rating_Date)}
        label="External Rating"
      />
    </div>
  );
}

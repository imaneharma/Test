import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CompanyEDDetails } from '@/lib/types/pri-cph';
import { cn } from '@/lib/utils';

interface EDAggProps {
  companies: CompanyEDDetails[];
  averagePriority: number;
  className?: string;
  onSelect?: (ricosId: string) => void;
}

export function EDAgg({ companies, averagePriority, className, onSelect }: EDAggProps) {
  return (
    <Card className={cn('bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg', className)}>
      <CardHeader className="bg-gradient-to-r from-green-600 to-green-800 rounded-t-lg py-4">
        <h3 className="text-white font-bold text-xl text-center">
          Lib ED - Top 10
        </h3>
      </CardHeader>
      <CardContent className="p-5 text-center">
        <div className="text-sm text-green-600 mb-2 font-medium">
          Average Priority Level
        </div>
        <div className="text-4xl font-bold text-green-600 mb-5">
          {averagePriority.toFixed(2)}
        </div>
        <div className="space-y-2">
          {companies.map((company) => (
            <button
              key={company.ricosId}
              onClick={() => onSelect?.(company.ricosId)}
              className="w-full text-left bg-gradient-to-r from-white to-gray-50 rounded-lg p-3.5 flex justify-between items-center shadow-sm border border-green-100 hover:border-green-600 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 hover:from-green-50 hover:to-green-100"
            >
              <div className="font-semibold text-gray-800 text-sm flex-grow text-left">
                {company.companyName} - {company.ricosId}
              </div>
              <Badge className={cn("font-bold px-3.5 py-1.5 shadow-md min-w-[65px] text-center", {
                "bg-gradient-to-r from-blue-600 to-blue-700 text-white": company.priorityLevel < 3.5,
                "bg-gradient-to-r from-green-600 to-green-700 text-white": company.priorityLevel >= 3.5,
              })}>
                {company.priorityLevel.toFixed(2)}
                {company.priorityLevel >= 3.5 ? (
                  <span className="text-yellow-300"> High</span>
                ) : (
                  <span className="text-green-300"> Low</span>
                )}
              </Badge>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

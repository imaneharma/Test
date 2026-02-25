import { CompanyESDetails } from '@/lib/types/pri-cph';
import { ESData } from '@/lib/types/company';
import { aggregateESData } from '@/lib/utils/aggregate-es';
import { EarlySignalsCard } from '@/components/features/company/cards/audit-trail/early-signals-card';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { formatDisplayDate } from '@/lib/utils/formatters';

export interface AggregateESCardProps {
  companies: CompanyESDetails[];
  averageProbability: number;
  esRaw?: ESData[] | null;
}

export function AggregateESInfoCard({ companies, averageProbability, esRaw }: AggregateESCardProps) {
  const synthetic = (esRaw && esRaw.length) ? aggregateESData(esRaw) : [
    {
      PredictionID: 'AGGREGATE',
      VariableName: 'Probability',
      VariableType: 'float',
      ValueString: '',
      ValueDate: '',
      ValueFloat: String(averageProbability || 0),
      ShapContribution: 0,
      RicosId: 'AGGREGATE',
    } as ESData,
  ];

  const hasData = Boolean((esRaw && esRaw.length) || companies.length > 0 || (averageProbability && averageProbability > 0));

  if (!hasData) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Early Signals Model</h3>
          </div>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1">
          <p className="text-sm text-muted-foreground">No data</p>
        </CardContent>
        {/* No badge shown when there is no ES data (kept file for potential re-use) */}
      </Card>
    );
  }

  return (
    <div className="h-full">
      <EarlySignalsCard data={synthetic} />
    </div>
  );
}

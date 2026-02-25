import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { AggregatedAuditTrail } from '@/lib/utils/pri-cph-processors';
import { parseNumber, formatSignedPercent } from '@/lib/utils/formatters';
import { ArrowUpIcon, ArrowDownIcon, MinusIcon } from 'lucide-react';

interface AggregateEquityInfoCardProps {
  data: AggregatedAuditTrail;
}

const PERIODS = [
  { key: 'Var_Equity_1d', label: '1D' },
  { key: 'Var_Equity_1w', label: '1W' },
  { key: 'Var_Equity_1m', label: '1M' },
  { key: 'Var_Equity_1q', label: '1Q' },
  { key: 'Var_Equity_1y', label: '1Y' },
];

export function AggregateEquityInfoCard({ data }: AggregateEquityInfoCardProps) {
  const hasData = PERIODS.some((period) => {
    const value = parseNumber((data as any)[period.key], 0);
    return value !== 0 && !isNaN(value);
  });

  if (!hasData) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Equity Information</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1">
          <p className="text-sm text-muted-foreground">No Equity data</p>
        </CardContent>
      </Card>
    );
  }

  const getVariation = (key: string) => {
    return parseNumber((data as any)[key], 0);
  };

  const formatValue = (value: number) => {
    return formatSignedPercent(value);
  };

  const getColor = (value: number) => {
    if (value > 0) return 'text-green-500';
    if (value < 0) return 'text-red-500';
    return 'text-muted-foreground';
  };

  const getIcon = (value: number) => {
    if (value > 0) return <ArrowUpIcon className="h-3.5 w-3.5" />;
    if (value < 0) return <ArrowDownIcon className="h-3.5 w-3.5" />;
    return <MinusIcon className="h-3.5 w-3.5" />;
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Equity Information</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="space-y-2">
          {PERIODS.map((period) => {
            const value = getVariation(period.key);
            return (
              <div
                key={period.key}
                className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2"
              >
                <span className="text-xs font-medium text-muted-foreground">{period.label}</span>
                <div className={`flex items-center gap-1 text-sm font-semibold ${getColor(value)}`}>
                  {getIcon(value)}
                  <span>{formatValue(value)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

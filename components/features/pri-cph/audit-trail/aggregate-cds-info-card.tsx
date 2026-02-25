import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { AggregatedAuditTrail } from '@/lib/utils/pri-cph-processors';
import { formatDisplayDate } from '@/lib/utils/formatters';
import { ArrowUpIcon, ArrowDownIcon, MinusIcon } from 'lucide-react';

interface AggregateCDSInfoCardProps {
  data: AggregatedAuditTrail;
}

const PERIODS = [
  { key: '1d', label: '1D' },
  { key: '1w', label: '1W' },
  { key: '1m', label: '1M' },
  { key: '1q', label: '1Q' },
  { key: '1y', label: '1Y' },
];

export function AggregateCDSInfoCard({ data }: AggregateCDSInfoCardProps) {
  const [showBps, setShowBps] = useState(true);

  const formatDate = (dateStr: string) => formatDisplayDate(dateStr || '');

  const hasData = PERIODS.some((period) => {
    const key = `Var_CDS_${period.key}_abs`;
    return parseFloat((data as any)[key]) !== 0;
  }) || data.Trade_Date_CDS;

  if (!hasData) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">CDS Information</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1">
          <p className="text-sm text-muted-foreground">No CDS data</p>
        </CardContent>
      </Card>
    );
  }

  const getVariation = (period: string) => {
    const key = showBps ? `Var_CDS_${period}_abs` : `Var_CDS_${period}`;
    const value = parseFloat((data as any)[key]) || 0;
    return value;
  };

  const formatValue = (value: number) => {
    const formattedNumber = `${value >= 0 ? '+' : ''}${value.toFixed(2)}`;
    return showBps ? formattedNumber : `${formattedNumber}%`;
  };

  const getColor = (value: number) => {
    if (value > 0) return 'text-red-500';
    if (value < 0) return 'text-green-500';
    return 'text-muted-foreground';
  };

  const getIcon = (value: number) => {
    if (value > 0) return <ArrowUpIcon className="h-3.5 w-3.5" />;
    if (value < 0) return <ArrowDownIcon className="h-3.5 w-3.5" />;
    return <MinusIcon className="h-3.5 w-3.5" />;
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base">CDS Information</CardTitle>
        {data.Trade_Date_CDS && (
          <Badge variant="outline" className="text-xs">
            {formatDate(data.Trade_Date_CDS)}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex-1 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">Variations ({showBps ? 'BPS' : '%'})</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">BPS</span>
            <Switch checked={!showBps} onCheckedChange={(checked) => setShowBps(!checked)} />
            <span className="text-xs text-muted-foreground">%</span>
          </div>
        </div>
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

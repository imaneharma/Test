import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { AggregatedAuditTrail } from '@/lib/utils/pri-cph-processors';
import { parseNumber } from '@/lib/utils/formatters';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip, ResponsiveContainer } from 'recharts';

interface AggregateTocadesRadarCardProps {
  data: AggregatedAuditTrail;
}

const TOCADE_FIELDS = [
  { key: 'Tocade_AlternativeSignals', label: 'Alternative Signals' },
  { key: 'Tocade_CDS', label: 'CDS' },
  { key: 'Tocade_DynamicNOF', label: 'Dynamic NOF' },
  { key: 'Tocade_Early_Warning', label: 'Early Warning' },
  { key: 'Tocade_EarlySignal', label: 'Early Signal' },
  { key: 'Tocade_Equity', label: 'Equity' },
  { key: 'Tocade_ext_rating_Eplus', label: 'Ext Rating E+' },
  { key: 'Tocade_ExternalRating', label: 'External Rating' },
  { key: 'Tocade_FinancialsRatios', label: 'Financial Ratios' },
  { key: 'Tocade_Forbearance', label: 'Forbearance' },
  { key: 'Tocade_Fraude_1', label: 'Fraud' },
  { key: 'Tocade_InternalIndicators', label: 'Internal Indicators' },
  { key: 'Tocade_Market', label: 'Market' },
  { key: 'Tocade_News_Digimind', label: 'News' },
  { key: 'Tocade_notch_gap', label: 'Notch Gap' },
  { key: 'Tocade_outlook_change', label: 'Outlook Change' },
  { key: 'Tocade_SectorIndicators', label: 'Sector Indicators' },
  { key: 'Tocade_Utilizations', label: 'Utilizations' },
];

export function AggregateTocadesRadarCard({ data }: AggregateTocadesRadarCardProps) {
  const chartData = TOCADE_FIELDS.map((field) => ({
    subject: field.label,
    value: parseNumber((data as any)[field.key]),
    fullMark: 5,
  })).sort((a, b) => b.value - a.value);

  const hasAny = chartData.some(d => d.value && d.value !== 0);
  if (!hasAny) {
    return (
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Tocades Information</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1">
          <p className="text-sm text-muted-foreground">No Tocades data</p>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-lg border bg-background p-2 shadow-lg max-w-sm">
          <p className="font-semibold text-sm">{data.subject}</p>
          <p className="text-xs">Value: {data.value.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Tocades Information</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center items-center" style={{ height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9 }} />
          <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fontSize: 9 }} />
          <Radar
            name="Tocade"
            dataKey="value"
            stroke="hsl(var(--primary))"
            fill="hsl(var(--primary))"
            fillOpacity={0.6}
          />
          <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

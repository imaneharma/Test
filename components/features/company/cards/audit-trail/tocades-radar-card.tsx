import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { EDAuditTrail } from '@/lib/types/company';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip, ResponsiveContainer } from 'recharts';

interface TocadesRadarCardProps {
  data: EDAuditTrail;
}

const TOCADE_FIELDS = [
  { key: 'Tocade_AlternativeSignals', label: 'Alternative Signals', story: 'Story_AlternativeSignals' },
  { key: 'Tocade_CDS', label: 'CDS', story: 'Story_CDS' },
  { key: 'Tocade_DynamicNOF', label: 'Dynamic NOF', story: 'Story_DynamicNOF' },
  { key: 'Tocade_Early_Warning', label: 'Early Warning', story: 'Story_InternalIndicators' },
  { key: 'Tocade_EarlySignal', label: 'Early Signal', story: 'Story_EarlySignal' },
  { key: 'Tocade_Equity', label: 'Equity', story: 'Story_Equity' },
  { key: 'Tocade_ext_rating_Eplus', label: 'Ext Rating E+', story: 'Story_ExternalRating' },
  { key: 'Tocade_ExternalRating', label: 'External Rating', story: 'Story_ExternalRating' },
  { key: 'Tocade_FinancialsRatios', label: 'Financial Ratios', story: 'Story_FinancialsRatios' },
  { key: 'Tocade_Forbearance', label: 'Forbearance', story: 'Story_Utilizations' },
  { key: 'Tocade_Fraude_1', label: 'Fraud', story: 'Fraud_story' },
  { key: 'Tocade_InternalIndicators', label: 'Internal Indicators', story: 'Story_InternalIndicators' },
  { key: 'Tocade_Market', label: 'Market', story: 'Story_Market' },
  { key: 'Tocade_News_Digimind', label: 'News', story: 'Story_InternalIndicators' },
  { key: 'Tocade_notch_gap', label: 'Notch Gap', story: 'Story_ExternalRating' },
  { key: 'Tocade_outlook_change', label: 'Outlook Change', story: 'Story_ExternalRating' },
  { key: 'Tocade_SectorIndicators', label: 'Sector Indicators', story: 'Story_SectorIndicators' },
  { key: 'Tocade_Utilizations', label: 'Utilizations', story: 'Story_Utilizations' },
];

export function TocadesRadarCard({ data }: TocadesRadarCardProps) {
  const chartData = TOCADE_FIELDS.map((field) => ({
    subject: field.label,
    value: parseFloat((data as any)[field.key]) || 0,
    fullMark: 5,
    story: (data as any)[field.story] || '',
  })).sort((a, b) => b.value - a.value);

  // Check if any tocade value is > 3.5
  const hasHighRisk = chartData.some(item => item.value > 3.5);
  const radarColor = hasHighRisk ? '#ef4444' : 'hsl(var(--primary))';

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-lg border bg-background p-2 shadow-lg max-w-sm">
          <p className="font-semibold text-sm">{data.subject}</p>
          <p className="text-xs">Value: {data.value.toFixed(2)}</p>
          {data.story && (
            <p className="mt-1 text-xs text-muted-foreground line-clamp-3">{data.story}</p>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="flex flex-col" style={{ minHeight: 220 }}>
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
            stroke={radarColor}
            fill={radarColor}
            fillOpacity={0.6}
          />
          <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

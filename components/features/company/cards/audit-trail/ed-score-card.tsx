import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { EDAuditTrail } from '@/lib/types/company';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface EDScoreCardProps {
  data: EDAuditTrail;
}

export function EDScoreCard({ data }: EDScoreCardProps) {
  const score = parseFloat(data.Score) || 0;
  
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  };

  // Red when score > 3.5, otherwise gradient colors
  const getFillColor = (score: number) => {
    if (score > 3.5) return '#ef4444'; // red
    if (score >= 3) return '#f97316'; // orange
    if (score >= 2) return '#eab308'; // yellow
    return '#22c55e'; // green
  };

  const chartData = [
    {
      name: 'Score',
      value: score,
      fill: getFillColor(score),
    },
  ];

  return (
    <Card className="flex flex-col relative" style={{ minHeight: 220 }}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="font-normal text-sm text-left max-w-[60%] truncate overflow-hidden whitespace-nowrap"
          >
            {data.CPY_Long_Name} - {data.CPY_CA_CIB_ID}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center flex-1 relative">
        <div className="text-center mb-1">
          <div className="text-sm font-medium text-muted-foreground">Priority Level</div>
        </div>
        <div className="relative w-full" style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="70%"
              barSize={22}
              data={chartData}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis type="number" domain={[0, 5]} angleAxisId={0} tick={false} />
              <RadialBar
                background
                dataKey="value"
                cornerRadius={10}
                fill={chartData[0].fill}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-3xl font-bold">{score.toFixed(2)}</div>
              <div className="text-xs text-muted-foreground">/ 5.00</div>
            </div>
          </div>
        </div>
      </CardContent>
      <TooltipProvider>
        <div className="absolute bottom-2 left-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="secondary"
                className="text-xs px-2 py-0.5 overflow-hidden whitespace-nowrap"
              >
                {data.MaxMacroCat}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>Max Tocade Category</p>
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="absolute bottom-2 right-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="secondary"
                className="text-xs px-2 py-0.5 overflow-hidden whitespace-nowrap"
              >
                {formatDate(data.AsOfDate)}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>As of Date</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </Card>
  );
}

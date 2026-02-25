import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { AggregatedAuditTrail } from '@/lib/utils/pri-cph-processors';
import { formatDisplayDate, parseNumber } from '@/lib/utils/formatters';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface AggregateEDScoreCardProps {
  data: AggregatedAuditTrail;
}

export function AggregateEDScoreCard({ data }: AggregateEDScoreCardProps) {
  const score = parseNumber(data.Score, 0);
  const hasData = !!(score && score > 0) || Boolean(data.AsOfDate);
  if (!hasData) {
    return (
      <Card className="h-full flex flex-col relative">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="font-normal text-sm text-left max-w-[60%] truncate overflow-hidden whitespace-nowrap"
            >
              ED Score (Mean)
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex items-center justify-center flex-1 relative">
          <div className="text-center mb-1">
            <div className="text-sm font-medium text-muted-foreground">Priority Level</div>
          </div>
          <div className="flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No ED data</p>
          </div>
        </CardContent>
        <div className="absolute bottom-2 left-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge variant="secondary" className="text-xs px-2 py-0.5 overflow-hidden whitespace-nowrap">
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
              <Badge variant="secondary" className="text-xs px-2 py-0.5 overflow-hidden whitespace-nowrap">
                {formatDisplayDate(data.AsOfDate)}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>As of Date</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </Card>
    );
  }

  const formatDate = (dateStr: string) => formatDisplayDate(dateStr || '');

  const chartData = [
    {
      name: 'Score',
      value: score,
      fill: score >= 4 ? '#ef4444' : score >= 3 ? '#f97316' : score >= 2 ? '#eab308' : '#22c55e',
    },
  ];

  return (
    <Card className="h-full flex flex-col relative">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="font-normal text-sm text-left max-w-[60%] truncate overflow-hidden whitespace-nowrap"
          >
            ED Score (Mean)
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
              <Badge variant="secondary" className="text-xs px-2 py-0.5 overflow-hidden whitespace-nowrap">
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
              <Badge variant="secondary" className="text-xs px-2 py-0.5 overflow-hidden whitespace-nowrap">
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

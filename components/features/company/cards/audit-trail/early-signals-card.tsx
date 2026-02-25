import { useState } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ESData } from '@/lib/types/company';
import { InfoIcon } from 'lucide-react';
import { ShapChart } from '../../charts/shap-chart';

interface EarlySignalsCardProps {
  data: ESData[];
}

export function EarlySignalsCard({ data }: EarlySignalsCardProps) {
  const [showChart, setShowChart] = useState(false);

  if (!data || data.length === 0) {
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
      </Card>
    );
  }

  const predictionId = data[0]?.PredictionID;
  const varMap = data.reduce((acc, item) => {
    acc[item.VariableName] = item;
    return acc;
  }, {} as Record<string, ESData>);

  const filingDate = varMap['filingDate']?.ValueDate || varMap['filingDate']?.ValueString;
  const marketDate = varMap['MARKETDATE']?.ValueDate || varMap['MARKETDATE']?.ValueString;
  const periodEndDate = varMap['periodEndDate']?.ValueDate || varMap['periodEndDate']?.ValueString;
  const probability = parseFloat(varMap['Probability']?.ValueFloat || '0');
  const nonIg = parseFloat(varMap['NON_IG']?.ValueFloat || '0');
  const currentSnp = varMap['SnP']?.ValueString || 'N/A';

  const indicators = data.filter(item => 
    !['filingDate', 'MARKETDATE', 'periodEndDate', 'Probability', 'NON_IG', 'SnP'].includes(item.VariableName)
  );

  const probabilityPercent = (probability * 100).toFixed(2);
  
  // Calculate downgrade info
  const spRatings = ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+', 'BBB', 'BBB-', 'BB+', 'BB', 'BB-', 'B+', 'B', 'B-', 'CCC+', 'CCC', 'CCC-', 'CC', 'C', 'D'];
  const isCurrentlyIG = nonIg === 0;
  
  let downgradeInfo = '';
  if (isCurrentlyIG) {
    downgradeInfo = `IG (${currentSnp}) → NON IG (BB+)`;
  } else {
    const currentIndex = spRatings.indexOf(currentSnp);
    if (currentIndex >= 0 && currentIndex < spRatings.length - 1) {
      const nextRating = spRatings[currentIndex + 1];
      downgradeInfo = `1 notch downgrade (${currentSnp} → ${nextRating})`;
    } else {
      downgradeInfo = `1 notch downgrade (${currentSnp})`;
    }
  }

  const yPredicted = probability > 0.5;
  const flagText = yPredicted ? 'DOWNGRADE' : 'STABLE';
  const flagVariant = yPredicted ? 'destructive' : 'default';

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const probabilityColor = probability >= 0.5 ? 'text-red-600' : 'text-green-600';
  const flagBgColor = yPredicted ? 'bg-red-600' : 'bg-blue-600';

  return (
    <Card className="h-full flex flex-col relative">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Early Signals Model</h3>
          <Popover open={showChart} onOpenChange={setShowChart}>
            <PopoverTrigger asChild>
              <button 
                className="p-1 rounded-md hover:bg-muted transition-colors"
                aria-label="Show SHAP chart"
              >
                <InfoIcon className="h-4 w-4 text-muted-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-[600px] max-h-[600px] overflow-auto" 
              align="end"
              side="left"
            >
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">SHAP Contributions</h4>
                <ShapChart indicators={indicators} />
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center relative pb-10">
        <div className="text-center space-y-3">
          <div>
            <div className="text-sm text-muted-foreground mb-1">Downgrade Probability</div>
            <div className={`text-4xl font-bold ${probabilityColor}`}>{probabilityPercent}%</div>
          </div>
          
          <div className={`inline-flex items-center justify-center px-4 py-2 rounded-md text-white font-bold text-lg ${flagBgColor}`}>
            {flagText}
          </div>

          <div className="text-sm space-y-1">
            <div className="font-medium">Current Rating: {currentSnp}</div>
            {yPredicted && (
              <div className="text-red-600 font-semibold text-base">{downgradeInfo}</div>
            )}
          </div>
        </div>
      </CardContent>
      
      <TooltipProvider>
        <div className="absolute bottom-2 left-2 flex flex-col gap-1">
          {periodEndDate && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-xs px-2 py-0.5">
                  {formatDate(periodEndDate)}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Period Date</p>
              </TooltipContent>
            </Tooltip>
          )}
          {filingDate && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-xs px-2 py-0.5">
                  {formatDate(filingDate)}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Filing Date</p>
              </TooltipContent>
            </Tooltip>
          )}
          {marketDate && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-xs px-2 py-0.5">
                  {formatDate(marketDate)}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>Market Date</p>
              </TooltipContent>
            </Tooltip>
          )}
        </div>

        <div className="absolute bottom-2 right-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge variant="secondary" className="text-xs px-2 py-0.5">
                {predictionId}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>Prediction ID</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </Card>
  );
}

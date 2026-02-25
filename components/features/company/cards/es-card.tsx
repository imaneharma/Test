import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ESData } from '@/lib/types/company';
import { ShapChart } from '../charts/shap-chart';

interface ESCardProps {
  data: ESData[];
}

export function ESCard({ data }: ESCardProps) {
  if (!data || data.length === 0) {
    return <div className="text-muted-foreground">No Early Signal data</div>;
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
  
  // Calculate downgrade info based on Python logic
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
  const badgeVariant = yPredicted ? 'destructive' : 'default';
  const flagText = yPredicted ? 'DOWNGRADE' : 'STABLE';

  return (
    <>
      <div className="space-y-4">
        <Card className="bg-white border-blue-200 gap-0 h-64 overflow-hidden grid grid-rows-[auto_1fr] p-0">
          <div className="bg-blue-600 text-white flex items-center px-4 py-3">
            <div className="text-xs space-y-1">{predictionId}</div>
            <div className="flex-1 flex justify-center">
              <h2 className="text-xl font-semibold">Early Signal</h2>
            </div>
            <div className="flex flex-col items-end text-xs space-y-1">
              {periodEndDate && <div>Period: {new Date(periodEndDate).toLocaleDateString()}</div>}
              {filingDate && <div>Filing: {new Date(filingDate).toLocaleDateString()}</div>}
              {marketDate && <div>Market: {new Date(marketDate).toLocaleDateString()}</div>}
            </div>
          </div>

          <div className="bg-blue-200 grid grid-cols-3 items-center px-4 text-blue-950">
            <div />
            <div className="text-center">
              <div className="text-sm text-blue-900/80 mb-1">Downgrade probability</div>
              <div className="text-3xl font-bold">{probabilityPercent}%</div>
            </div>
            <div className="text-center space-y-3">
              <Badge variant={badgeVariant} className="text-base px-4 py-2">{flagText}</Badge>
              <div className="text-sm space-y-1">
                <div className="text-blue-900/80">Current: <span className="font-semibold text-blue-950">{currentSnp}</span></div>
                {yPredicted && (
                  <div className="text-blue-900/80">Risk: <span className="font-semibold text-blue-950">{downgradeInfo}</span></div>
                )}
              </div>
            </div>
          </div>
        </Card>
        
        <ShapChart indicators={indicators} />
      </div>
    </>
  );
}

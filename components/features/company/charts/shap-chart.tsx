'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ESData } from '@/lib/types/company';

interface ShapChartProps {
  indicators: ESData[];
}

export function ShapChart({ indicators }: ShapChartProps) {
  const [limit, setLimit] = useState<number | null>(10);

  const shapData = indicators
    .map(item => {
      const shapValue = Number(item.ShapContribution);
      if (!Number.isFinite(shapValue) || shapValue === 0) {
        return null;
      }

      return {
        variable:
          item.VariableName.length > 25
            ? `${item.VariableName.substring(0, 25)}...`
            : item.VariableName,
        shapValue,
        absShap: Math.abs(shapValue),
        fullName: item.VariableName,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.absShap - a.absShap);

  if (shapData.length === 0) {
    return <div className="py-4 text-center text-muted-foreground">No SHAP values available</div>;
  }

  const displayData = limit ? shapData.slice(0, limit) : shapData;
  const maxAbsValue = Math.max(...displayData.map(d => d.absShap));

  return (
    <div className="space-y-6">
      <div className="flex justify-center gap-2">
        <Button variant={limit === 10 ? 'default' : 'outline'} size="sm" onClick={() => setLimit(10)}>
          Top 10
        </Button>
        <Button variant={limit === 50 ? 'default' : 'outline'} size="sm" onClick={() => setLimit(50)}>
          Top 50
        </Button>
        <Button variant={limit === null ? 'default' : 'outline'} size="sm" onClick={() => setLimit(null)}>
          All
        </Button>
      </div>

      <div className="space-y-2">
        <h3 className="mb-2 text-center text-sm font-semibold">Variable Importance (SHAP values)</h3>
        {displayData.map(item => {
          const widthPercent = maxAbsValue > 0 ? (item.absShap / maxAbsValue) * 100 : 0;
          const normalizedWidth = Math.max(widthPercent, 1);
          const positiveWidth = item.shapValue > 0 ? normalizedWidth : 0;
          const negativeWidth = item.shapValue < 0 ? normalizedWidth : 0;

          return (
            <div
              key={`${item.fullName}-${item.shapValue}`}
              className="flex items-center gap-3 text-xs"
              title={`${item.fullName}: ${item.shapValue.toFixed(4)}`}
            >
              <div className="w-36 flex-shrink-0 truncate text-right font-medium">{item.variable}</div>
              <div className="flex-1">
                <div className="relative flex h-7 overflow-hidden rounded bg-muted">
                  <div className="absolute inset-y-0 left-1/2 w-px bg-border" />
                  <div className="relative w-1/2">
                    <div
                      className="absolute inset-y-0 right-0 rounded-l bg-destructive/80"
                      style={{ width: `${negativeWidth}%` }}
                    />
                  </div>
                  <div className="relative w-1/2">
                    <div
                      className="absolute inset-y-0 left-0 rounded-r bg-primary/80"
                      style={{ width: `${positiveWidth}%` }}
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-foreground">
                    {item.shapValue.toFixed(4)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

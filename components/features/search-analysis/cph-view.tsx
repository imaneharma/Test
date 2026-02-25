import { useCPHAggregateData } from '@/lib/hooks/use-aggregate-data';
import { LoadingSpinner } from '@/components/atoms/loading-spinner';
import { CPHHeader } from '@/components/features/pri-cph/header/cph-header';
import { ESAgg } from '@/components/features/pri-cph/agg/es-agg';
import { EDAgg } from '@/components/features/pri-cph/agg/ed-agg';
import { aggregateESData } from '@/lib/utils/aggregate-es';
import { EarlySignalsCard } from '@/components/features/company/cards/audit-trail/early-signals-card';
import { AggregateNewsPanel } from '@/components/features/pri-cph/agg/news-panel';
import { CompanyListItem } from '@/lib/types/pri-cph';
import { AggregateAuditTrailDashboard } from '@/components/features/pri-cph/audit-trail';
import { useState } from 'react';
import { AuditTrailDashboard } from '@/components/features/company/cards/audit-trail';

interface CPHViewProps {
  cphRef: string;
  companiesSource: CompanyListItem[];
  onCompanySelect?: (ricosId: string) => void;
  cphNameHint?: string | null;
}

export function CPHView({ cphRef, companiesSource, onCompanySelect, cphNameHint }: CPHViewProps) {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const {
    companies,
    esAggregate,
    edAggregate,
    esAverage,
    edAverage,
    esRaw,
    auditTrails,
    news,
    recaps,
    cphName,
    isLoading,
    error,
  } = useCPHAggregateData(
    cphRef,
    companiesSource
  );

  const syntheticES = aggregateESData(esRaw ?? []);

  // Normalize IDs for comparison (strip leading zeros) so padded and unpadded IDs match
  const normalize = (id: unknown) => String(id ?? '').replace(/^0+/, '');

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="text-center text-destructive p-4">
        Error loading CPH data
      </div>
    );
  }

  if (companies.length === 0) {
    return (
      <div className="text-center text-muted-foreground p-4">
        No CPH data found
      </div>
    );
  }

  const computedCphName = (cphNameHint && cphNameHint.trim()) || cphName || '';
  return (
    <div className="space-y-4 p-6">
      {auditTrails && auditTrails.length > 0 && (
        <AggregateAuditTrailDashboard auditTrails={auditTrails} esCompanies={esAggregate} esAverage={esAverage} esRaw={esRaw} />
      )}
      
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex h-full flex-col gap-4">
          <div className="max-h-[400px] w-full flex-1 overflow-hidden bg-card p-4">
            <CPHHeader cphCode={cphRef} cphName={computedCphName} companies={companies} />
          </div>
        </div>
        <div className="flex h-full max-h-[400px] w-full flex-col bg-card p-4">
          <AggregateNewsPanel
            className="h-full overflow-hidden"
            news={news}
            recaps={recaps}
            emptyMessage="No aggregated news or recaps for this CPH."
          />
        </div>
        <div className="h-full">
          <ESAgg className="h-full p-0" companies={esAggregate} averageProbability={esAverage} onSelect={(ricosId) => { setSelectedCompany(ricosId); onCompanySelect?.(ricosId); }} />
        </div>
        <div className="h-full">
          <EDAgg className="h-full p-0" companies={edAggregate} averagePriority={edAverage} onSelect={(ricosId) => { setSelectedCompany(ricosId); onCompanySelect?.(ricosId); }} />
        </div>
      </div>
      {selectedCompany && (
        <div className="mt-4">
          <AuditTrailDashboard
            data={auditTrails.filter(a => normalize(a.CPY_CA_CIB_ID) === normalize(selectedCompany))}
            esData={(esRaw as any[]).filter((e: any) => normalize(e.RicosId) === normalize(selectedCompany))}
          />
        </div>
      )}
    </div>
  );

}

import { useState } from 'react';
import { AggregatedAuditTrail, aggregateAuditTrails } from '@/lib/utils/pri-cph-processors';
import { EDAuditTrail } from '@/lib/types/company';
import { CompanyESDetails } from '@/lib/types/pri-cph';
import { ESData } from '@/lib/types/company';
import { AggregateEDScoreCard } from './aggregate-ed-score-card';
import { AggregateTocadesRadarCard } from './aggregate-tocades-radar-card';
import { AggregateCDSInfoCard } from './aggregate-cds-info-card';
import { AggregateEquityInfoCard } from './aggregate-equity-info-card';
import { AggregateESInfoCard } from './aggregate-es-info-card';

interface AggregateAuditTrailDashboardProps {
  auditTrails: EDAuditTrail[];
  esCompanies?: CompanyESDetails[];
  esAverage?: number;
  esRaw?: ESData[];
}

export function AggregateAuditTrailDashboard({ auditTrails, esCompanies, esAverage, esRaw }: AggregateAuditTrailDashboardProps) {
  const [aggregateType, setAggregateType] = useState<'mean' | 'max' | 'min'>('mean');
  

  if (!auditTrails || auditTrails.length === 0) {
    return null;
  }

  const aggregatedData = aggregateAuditTrails(auditTrails, aggregateType);

  if (!aggregatedData) {
    return null;
  }

  return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5" style={{ minHeight: '360px' }}>
        <AggregateEDScoreCard data={aggregatedData} />
      <AggregateTocadesRadarCard data={aggregatedData} />
      <AggregateCDSInfoCard data={aggregatedData} />
      <AggregateEquityInfoCard data={aggregatedData} />
  <AggregateESInfoCard companies={esCompanies ?? []} averageProbability={esAverage ?? 0} esRaw={esRaw ?? []} />
    </div>
  );
}

import { EDAuditTrail, ESData } from '@/lib/types/company';
import { EDScoreCard } from './ed-score-card';
import { TocadesRadarCard } from './tocades-radar-card';
import { CDSInfoCard } from './cds-info-card';
import { EquityInfoCard } from './equity-info-card';
import { EarlySignalsCard } from './early-signals-card';

interface AuditTrailDashboardProps {
  data: EDAuditTrail[];
  esData?: ESData[];
}

export function AuditTrailDashboard({ data, esData }: AuditTrailDashboardProps) {
  if (!data || data.length === 0) {
    return null;
  }

  const auditTrail = data[0];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5" style={{ minHeight: '260px' }}>
      <EDScoreCard data={auditTrail} />
      <TocadesRadarCard data={auditTrail} />
      <CDSInfoCard data={auditTrail} />
      <EquityInfoCard data={auditTrail} />
      <EarlySignalsCard data={esData ?? []} />
    </div>
  );
}

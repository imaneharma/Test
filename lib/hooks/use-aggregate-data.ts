import { useQuery } from '@tanstack/react-query';
import { priCphService } from '@/lib/api/services/pri-cph';
import {
  CompanyESDetails,
  CompanyEDDetails,
  CompanyListItem,
  PRIInfo,
} from '@/lib/types/pri-cph';
import { NewsItem, NewsRecap } from '@/lib/types/company';

export interface AggregateDataHook {
  priInfo: PRIInfo | null;
  companies: CompanyListItem[];
  esAggregate: CompanyESDetails[];
  edAggregate: CompanyEDDetails[];
  esRaw: any[];
  edRaw: any[];
  esAverage: number;
  edAverage: number;
  auditTrails: any[];
  news: NewsItem[];
  recaps: NewsRecap[];
  cphCode: string | null;
  cphName: string | null;
  isLoading: boolean;
  error: unknown;
}

export const usePRIAggregateData = (
  priCode: string | null,
  companies: CompanyListItem[],
  priInfoList: PRIInfo[]
): AggregateDataHook => {
  const options = companies.length > 0 && priInfoList.length > 0
    ? { companies, priInfoList }
    : undefined;

  const query = useQuery({
    queryKey: ['priAggregate', priCode],
    queryFn: () => priCphService.getPRIData(priCode!, options),
    enabled: !!priCode,
  });
  // Helper: build CompanyEDDetails[] and average from audit trails if edData missing
  function buildEdFromAudit(auditTrails: any[], companiesList: CompanyListItem[]) {
    if (!auditTrails || auditTrails.length === 0) return { companies: [], averagePriority: 0 };
    const entries: { ricosId: string; priorityLevel: number; companyName: string }[] = [];
    const normalize = (id: unknown) => String(id ?? '').replace(/^0+/, '');

    for (const c of companiesList) {
      const ricosId = String(c.ObjectId || '').padStart(10, '0');
      const norm = normalize(ricosId);
      const matches = (auditTrails as any[]).filter((t) => normalize(t.CPY_CA_CIB_ID) === norm);
      if (!matches || matches.length === 0) continue;
      const sorted = [...matches].sort((a, b) => {
        const da = a.AsOfDate ? Date.parse(a.AsOfDate) : 0;
        const db = b.AsOfDate ? Date.parse(b.AsOfDate) : 0;
        return db - da;
      });
      const latest = sorted[0];
      const priorityLevel = parseFloat(latest.Score || '0') || 0;
      if (priorityLevel > 0) entries.push({ ricosId, priorityLevel, companyName: c.CPYLongName || c.ORG_NAME || 'Unknown' });
    }

    const top10 = entries.sort((a, b) => b.priorityLevel - a.priorityLevel).slice(0, 10).map((e) => ({ ricosId: e.ricosId, priorityLevel: e.priorityLevel, companyName: e.companyName }));
    const averagePriority = top10.length > 0 ? top10.reduce((s, c) => s + c.priorityLevel, 0) / top10.length : 0;
    return { companies: top10, averagePriority };
  }

  const rawEd = query.data?.edData ?? null;
  const audit = query.data?.auditTrails ?? [];
  const edFromAudit = !rawEd && audit && audit.length > 0 ? buildEdFromAudit(audit, query.data?.companies ?? []) : null;

  return {
  priInfo: query.data?.priInfo ?? null,
  companies: query.data?.companies ?? [],
  esAggregate: query.data?.esData?.companies ?? [],
  esRaw: query.data?.esRaw ?? [],
  edAggregate: rawEd?.companies ?? edFromAudit?.companies ?? [],
  edRaw: query.data?.edRaw ?? [],
  esAverage: query.data?.esData?.averageProbability ?? 0,
  edAverage: rawEd?.averagePriority ?? edFromAudit?.averagePriority ?? 0,
  auditTrails: audit,
  news: query.data?.news ?? [],
  recaps: query.data?.recaps ?? [],
    cphCode: null,
    cphName: null,
    isLoading: query.isLoading,
    error: query.error,
  };
};

export const useCPHAggregateData = (
  cphRef: string | null,
  companies: CompanyListItem[]
): AggregateDataHook => {
  const options = companies.length > 0 ? { companies } : undefined;

  const query = useQuery({
    queryKey: ['cphAggregate', cphRef],
    queryFn: () => priCphService.getCPHData(cphRef!, options),
    enabled: !!cphRef,
  });

  return {
    priInfo: null,
  companies: query.data?.companies ?? [],
  esAggregate: query.data?.esData?.companies ?? [],
  esRaw: query.data?.esRaw ?? [],
  edAggregate: query.data?.edData?.companies ?? [],
  edRaw: query.data?.edRaw ?? [],
  esAverage: query.data?.esData?.averageProbability ?? 0,
  edAverage: query.data?.edData?.averagePriority ?? 0,
  auditTrails: query.data?.auditTrails ?? [],
  news: query.data?.news ?? [],
  recaps: query.data?.recaps ?? [],
  cphCode: query.data?.cphCode ?? cphRef ?? null,
  cphName: query.data?.cphName ?? null,
    isLoading: query.isLoading,
    error: query.error,
  };
};

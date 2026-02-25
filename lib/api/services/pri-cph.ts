import config from '@/lib/config';
import { apiClient } from '../client';
import { PRIData, CPHData, PRIInfo, CompanyListItem, CompanyEDDetails } from '@/lib/types/pri-cph';
import { processESData } from '@/lib/utils/pri-cph-processors';
import { EDAuditTrail, ESData, NewsItem, NewsRecap } from '@/lib/types/company';

function padRicosId(ricosId: string | number | null | undefined): string | null {
  if (ricosId == null) return null;
  return String(ricosId).padStart(10, '0');
}

function sortNewsByScore(news: NewsItem[]): NewsItem[] {
  return [...news].sort((a, b) => {
    const scoreA = Number.isFinite(a.score) ? a.score : Number.POSITIVE_INFINITY;
    const scoreB = Number.isFinite(b.score) ? b.score : Number.POSITIVE_INFINITY;
    if (scoreA !== scoreB) return scoreA - scoreB;
    
    const dateA = a.PublicationDate ? new Date(a.PublicationDate).getTime() : 0;
    const dateB = b.PublicationDate ? new Date(b.PublicationDate).getTime() : 0;
    return dateB - dateA;
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch(() => {
        clearTimeout(timer);
        resolve(fallback);
      });
  });
}

function dedupeRecaps(recaps: NewsRecap[]): NewsRecap[] {
  const seen = new Map<string, NewsRecap>();
  
  for (const recap of recaps) {
    const id = recap.NewsId || `${recap.RecapDate ?? ''}-${recap.Recap?.slice(0, 50) ?? ''}`;
    if (!seen.has(id)) seen.set(id, recap);
  }
  
  return Array.from(seen.values()).sort((a, b) => {
    const dateA = a.RecapDate ? new Date(a.RecapDate).getTime() : 0;
    const dateB = b.RecapDate ? new Date(b.RecapDate).getTime() : 0;
    return dateB - dateA;
  });
}

function buildCompanyNameMap(companies: CompanyListItem[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const company of companies) {
    const ricosId = padRicosId(company.ObjectId);
    if (ricosId) {
      map.set(ricosId, company.CPYLongName || company.ORG_NAME || 'Unknown');
    }
  }
  return map;
}

function buildEDData(auditTrails: EDAuditTrail[], companies: CompanyListItem[]) {
  if (!auditTrails?.length) return null;
  
  const companyPriorities: CompanyEDDetails[] = [];
  
  // helper to normalize ids for comparison (strip leading zeros)
  const normalize = (id: unknown) => String(id ?? '').replace(/^0+/, '');

  for (const company of companies) {
    const ricosId = padRicosId(company.ObjectId);
    if (!ricosId) continue;

    const normRicos = normalize(ricosId);
  const matches = auditTrails.filter((t) => normalize(t.CPY_CA_CIB_ID) === normRicos);
    if (!matches.length) continue;
    
    const latest = matches.sort((a, b) => {
      const dateA = a.AsOfDate ? Date.parse(a.AsOfDate) : 0;
      const dateB = b.AsOfDate ? Date.parse(b.AsOfDate) : 0;
      return dateB - dateA;
    })[0];
    
    const priorityLevel = parseFloat((latest as any).Score) || 0;
    if (priorityLevel > 0) {
      companyPriorities.push({ ricosId, priorityLevel, companyName: '' });
    }
  }
  
  const top10Companies = companyPriorities
    .sort((a, b) => b.priorityLevel - a.priorityLevel)
    .slice(0, 10);
  
  const averagePriority = top10Companies.length > 0
    ? top10Companies.reduce((sum, c) => sum + c.priorityLevel, 0) / top10Companies.length
    : 0;
  
  return { companies: top10Companies, averagePriority };
}

async function fetchBulkData(payload: { RicosId: string }[]) {
  const [esResult, newsResult, recapsResult, auditResult] = await Promise.allSettled([
    apiClient.post<ESData[]>(config.endpoints.getESData, payload),
    withTimeout(apiClient.post<NewsItem[]>(config.endpoints.getNews, payload), 5000, []),
    withTimeout(apiClient.post<NewsRecap[]>(config.endpoints.getNewsRecaps, payload), 5000, []),
    apiClient.post<EDAuditTrail[]>(config.endpoints.getAuditTrails, payload),
  ]);
  
  [esResult, newsResult, recapsResult, auditResult].forEach((result, idx) => {
    if (result.status === 'rejected') {
      console.warn(`Bulk request ${idx} failed:`, result.reason);
    }
  });
  
  return {
    esResponse: esResult.status === 'fulfilled' ? esResult.value : null,
    newsResponse: newsResult.status === 'fulfilled' ? newsResult.value : [],
    recapsResponse: recapsResult.status === 'fulfilled' ? recapsResult.value : [],
    auditTrailsResponse: auditResult.status === 'fulfilled' ? auditResult.value : [],
  };
}

function enrichWithCompanyNames(
  esData: ReturnType<typeof processESData> | null,
  edData: ReturnType<typeof buildEDData>,
  companyMap: Map<string, string>
) {
  if (esData) {
    esData.companies.forEach((company) => {
      company.companyName = companyMap.get(company.ricosId) || 'Unknown';
    });
  }
  
  if (edData) {
    edData.companies.forEach((company) => {
      company.companyName = companyMap.get(company.ricosId) || 'Unknown';
    });
  }
}

export const priCphService = {
  async getPRIData(
    priCode: string,
    options?: { companies?: CompanyListItem[]; priInfoList?: PRIInfo[] }
  ): Promise<PRIData> {
    try {
      const allCompanies = options?.companies ?? await apiClient.post<CompanyListItem[]>(config.endpoints.getAllCompanies);
      const priInfoList = options?.priInfoList ?? await apiClient.post<PRIInfo[]>(config.endpoints.getAllPRI);
      
      const priCompanies = allCompanies.filter((c) => c.PRI === priCode);
      if (!priCompanies.length) {
        return { companies: [], esData: null, edData: null, priInfo: null, news: [], recaps: [], auditTrails: [] };
      }
      
      const priInfo = priInfoList.find((pri) => pri.IndividualRisksPole_Code === priCode) || null;
      if (priInfo) priInfo.company_count = priCompanies.length;
      
      const ricosIds = priCompanies.map((c) => padRicosId(c.ObjectId)).filter((id): id is string => Boolean(id));
      if (!ricosIds.length) {
        return { companies: priCompanies, esData: null, edData: null, priInfo, news: [], recaps: [], auditTrails: [] };
      }
      
      const payload = ricosIds.map((id) => ({ RicosId: id }));
      const { esResponse, newsResponse, recapsResponse, auditTrailsResponse } = await fetchBulkData(payload);
      
      const esData = esResponse?.length ? processESData(esResponse) : null;
      const esRaw = esResponse?.length ? esResponse : [];
      const news = sortNewsByScore(newsResponse);
      const recaps = dedupeRecaps(recapsResponse);
      const auditTrails = auditTrailsResponse;
      const edData = buildEDData(auditTrails, priCompanies);
      
      const companyMap = buildCompanyNameMap(priCompanies);
      enrichWithCompanyNames(esData, edData, companyMap);
      
      return { companies: priCompanies, esData, esRaw, edData, priInfo, news, recaps, auditTrails };
    } catch (error) {
      console.error('[getPRIData] Error:', { priCode, error });
      throw error;
    }
  },

  async getCPHData(
    cphCode: string,
    options?: { companies?: CompanyListItem[] }
  ): Promise<CPHData> {
    try {
      const allCompanies = options?.companies ?? await apiClient.post<CompanyListItem[]>(config.endpoints.getAllCompanies);
      const cphCompanies = allCompanies.filter((c) => c.CPH_Reference === cphCode);
      
      if (!cphCompanies.length) {
        return { companies: [], esData: null, edData: null, cphCode, cphName: '', news: [], recaps: [], auditTrails: [] };
      }
      
      const cphName = cphCompanies[0]?.GPE_ShortName || '';
      const ricosIds = cphCompanies.map((c) => padRicosId(c.ObjectId)).filter((id): id is string => Boolean(id));
      
      if (!ricosIds.length) {
        return { companies: cphCompanies, esData: null, edData: null, cphCode, cphName, news: [], recaps: [], auditTrails: [] };
      }
      
      const payload = ricosIds.map((id) => ({ RicosId: id }));
      const { esResponse, newsResponse, recapsResponse, auditTrailsResponse } = await fetchBulkData(payload);
      
      const esData = esResponse?.length ? processESData(esResponse) : null;
      const esRaw = esResponse?.length ? esResponse : [];
      const news = sortNewsByScore(newsResponse);
      const recaps = dedupeRecaps(recapsResponse);
      const auditTrails = auditTrailsResponse;
      const edData = buildEDData(auditTrails, cphCompanies);
      
      const companyMap = buildCompanyNameMap(cphCompanies);
      enrichWithCompanyNames(esData, edData, companyMap);
      
      return { companies: cphCompanies, esData, esRaw, edData, cphCode, cphName, news, recaps, auditTrails };
    } catch (error) {
      console.error('[getCPHData] Error:', { cphCode, error });
      throw error;
    }
  },
};
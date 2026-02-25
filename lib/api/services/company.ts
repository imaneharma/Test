import config from '@/lib/config';
import { apiClient } from '../client';
import { Company, ESData, EDData, NewsItem, NewsRecap, CompanySearchResult, EDAuditTrail } from '@/lib/types/company';

export const companyService = {
  async getAllCompanies(): Promise<CompanySearchResult[]> {
    return apiClient.post<CompanySearchResult[]>(config.endpoints.getAllCompanies);
  },

  async getCompanyInfo(ricosId: string): Promise<Company[]> {
    return apiClient.post<Company[]>(config.endpoints.getCompanyInfo, { RicosId: ricosId });
  },

  async getESData(ricosId: string): Promise<ESData[]> {
    return apiClient.post<ESData[]>(config.endpoints.getESData, [{ RicosId: ricosId }]);
  },

  async getEDData(ricosId: string): Promise<EDData[]> {
    const auditTrails = await apiClient.post<EDAuditTrail[]>(config.endpoints.getAuditTrails, [{ RicosId: ricosId }]);
    if (!auditTrails?.length) return [];

    const latest = auditTrails.sort((a, b) => new Date(b.AsOfDate).getTime() - new Date(a.AsOfDate).getTime())[0];
    const score = parseFloat(latest?.Score || '0') || 0;

    return [{
      Total: { FloatValue: score, StringValue: String(score) },
      RicosId: ricosId,
    }];
  },

  async GetEDAuditTrails(ricosId: string): Promise<EDAuditTrail[]> {
    return apiClient.post<EDAuditTrail[]>(config.endpoints.getAuditTrails, [{ RicosId: ricosId }]);
  },

  async getNews(ricosId: string): Promise<NewsItem[]> {
    return apiClient.post<NewsItem[]>(config.endpoints.getNews, [{ RicosId: ricosId }]);
  },

  async getNewsBulk(ricosIds: string[]): Promise<NewsItem[]> {
    return apiClient.post<NewsItem[]>(config.endpoints.getNews, ricosIds.map(id => ({ RicosId: id })));
  },

  async getNewsRecaps(ricosId: string): Promise<NewsRecap[]> {
    return apiClient.post<NewsRecap[]>(config.endpoints.getNewsRecaps, [{ RicosId: ricosId }]);
  },

  async getNewsRecapsBulk(ricosIds: string[]): Promise<NewsRecap[]> {
    return apiClient.post<NewsRecap[]>(config.endpoints.getNewsRecaps, ricosIds.map(id => ({ RicosId: id })));
  },

  async getESDataBulk(ricosIds: string[]): Promise<ESData[]> {
    return apiClient.post<ESData[]>(config.endpoints.getESData, ricosIds.map(id => ({ RicosId: id })));
  },

  async getEDDataBulk(ricosIds: string[]): Promise<EDData[]> {
    const auditTrails = await apiClient.post<EDAuditTrail[]>(config.endpoints.getAuditTrails, ricosIds.map(id => ({ RicosId: id })));
    if (!auditTrails?.length) return [];

    const groups: Record<string, EDAuditTrail[]> = {};
    auditTrails.forEach((t: any) => {
      const key = t.RicosId || t.CPY_CA_CIB_ID || 'unknown';
      (groups[key] ||= []).push(t);
    });

    return Object.entries(groups).map(([key, trails]) => {
      const latest = trails.sort((a, b) => new Date(b.AsOfDate).getTime() - new Date(a.AsOfDate).getTime())[0];
      const score = parseFloat(latest?.Score || '0') || 0;
      return {
        Total: { FloatValue: score, StringValue: String(score) },
        RicosId: key,
      };
    });
  },

  async GetEDAuditTrailsBulk(ricosIds: string[]): Promise<EDAuditTrail[]> {
    return apiClient.post<EDAuditTrail[]>(config.endpoints.getAuditTrails, ricosIds.map(id => ({ RicosId: id })));
  },
};
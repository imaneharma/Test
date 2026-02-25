import config from '@/lib/config';
import { apiClient } from '../client';
import { PRIInfo, PRICompany } from '@/lib/types/pri';
import { CompanySearchResult } from '@/lib/types/company';

export const priService = {
  async getAllPRI(): Promise<PRIInfo[]> {
    try {
      const result = await apiClient.post<PRIInfo[]>(config.endpoints.getAllPRI);
      console.log('[getAllPRI] Success:', result);
      return result;
    } catch (error) {
      console.error('[getAllPRI] Error:', error);
      throw error;
    }
  },

  async getPRICompanies(priId: string): Promise<PRICompany[]> {
    try {
      const allCompanies = await apiClient.post<CompanySearchResult[]>(config.endpoints.getAllCompanies);
      const result = allCompanies.filter(company => (company as any).PRI === priId);
      console.log('[getPRICompanies] Success:', { priId, result });
      return result as PRICompany[];
    } catch (error) {
      console.error('[getPRICompanies] Error:', { priId, error });
      throw error;
    }
  },
};

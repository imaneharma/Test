import { useQuery } from '@tanstack/react-query';
import { companyService } from '@/lib/api/services/company';
import { enrichCompanyWithESData } from '@/lib/utils/data-processors';
import { Company } from '@/lib/types/company';
import { CompanyListItem } from '@/lib/types/pri-cph';

export const useCompanyData = (ricosId: string | null, companiesList?: CompanyListItem[]) => {
  const companyQuery = useQuery({
    queryKey: ['company', ricosId],
    queryFn: async () => {
      if (!ricosId) return null;
      const data = await companyService.getCompanyInfo(ricosId);
      return data[0] || null;
    },
    enabled: !!ricosId,
  });

  const esQuery = useQuery({
    queryKey: ['es', ricosId],
    queryFn: () => companyService.getESData(ricosId!),
    enabled: !!ricosId,
  });

  const auditTrailQuery = useQuery({
    queryKey: ['auditTrail', ricosId],
    queryFn: () => companyService.GetEDAuditTrails(ricosId!),
    enabled: !!ricosId,
  });

  const newsQuery = useQuery({
    queryKey: ['news', ricosId],
    queryFn: () => companyService.getNews(ricosId!),
    enabled: !!ricosId,
  });

  const recapsQuery = useQuery({
    queryKey: ['recaps', ricosId],
    queryFn: () => companyService.getNewsRecaps(ricosId!),
    enabled: !!ricosId,
  });

  const enrichedCompany = companyQuery.data && esQuery.data
    ? enrichCompanyWithESData(companyQuery.data, esQuery.data)
    : companyQuery.data;

  const normalizeId = (value: string | number | null | undefined) =>
    value === null || value === undefined ? '' : String(value).trim();

  const resolvedCompanyMeta = enrichedCompany && Array.isArray(companiesList) && companiesList.length > 0
    ? companiesList.find((candidate) => {
        const candidateObjectId = normalizeId(candidate.ObjectId);
        const candidateCpy = normalizeId(candidate.CPY);
        const targetObjectId = normalizeId(enrichedCompany.ObjectId);
        const targetCpy = normalizeId(enrichedCompany.CPY);
        const targetRicosId = normalizeId(ricosId);
        return (
          (candidateObjectId && candidateObjectId === targetObjectId) ||
          (candidateObjectId && candidateObjectId === targetRicosId) ||
          (candidateCpy && candidateCpy === targetCpy) ||
          (candidateCpy && candidateCpy === targetRicosId)
        );
      })
    : null;

  const derivedCphName = resolvedCompanyMeta?.GPE_ShortName
    || resolvedCompanyMeta?.CPYLongName
    || resolvedCompanyMeta?.ORG_NAME
    || '';

  const company: Company | null = enrichedCompany
    ? { ...enrichedCompany, CPH_Name: derivedCphName || enrichedCompany.CPH_Name }
    : null;

  return {
    company,
    esData: esQuery.data || [],
    auditTrail: auditTrailQuery.data || [],
    news: newsQuery.data || [],
    recaps: recapsQuery.data || [],
    isLoading: companyQuery.isLoading || esQuery.isLoading || auditTrailQuery.isLoading,
    error: companyQuery.error || esQuery.error || auditTrailQuery.error,
  };
};

import { useQuery } from '@tanstack/react-query';
import { priService } from '@/lib/api/services/pri';
import { companyService } from '@/lib/api/services/company';
import { padRicosId } from '@/lib/utils/data-processors';

export const usePRIData = (priId: string | null) => {
  const priInfoQuery = useQuery({
    queryKey: ['priInfo'],
    queryFn: priService.getAllPRI,
    enabled: !!priId,
  });

  const priData = priInfoQuery.data?.find(
    (pri) => pri.IndividualRisksPole_Code === priId
  );

  const companiesQuery = useQuery({
    queryKey: ['priCompanies', priId],
    queryFn: () => priService.getPRICompanies(priId!),
    enabled: !!priId && !!priData,
  });

  const ricosIds = companiesQuery.data?.map((company) =>
    padRicosId(String(company.ObjectId))
  ) || [];

  const esQuery = useQuery({
    queryKey: ['priBulkES', priId],
    queryFn: () => companyService.getESDataBulk(ricosIds),
    enabled: ricosIds.length > 0,
  });

  const edQuery = useQuery({
    queryKey: ['priBulkED', priId],
    // switched to audit trail bulk; ED endpoint is being discarded in favor of audit-trails
    queryFn: () => companyService.GetEDAuditTrailsBulk(ricosIds),
    enabled: ricosIds.length > 0,
  });

  return {
    priData: priData ? { ...priData, company_count: companiesQuery.data?.length || 0 } : null,
    companies: companiesQuery.data || [],
    esData: esQuery.data || [],
    edData: edQuery.data || [],
    isLoading: priInfoQuery.isLoading || companiesQuery.isLoading,
    error: priInfoQuery.error || companiesQuery.error,
  };
};

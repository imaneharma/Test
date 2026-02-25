import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { companyService } from '@/lib/api/services/company';
import { priService } from '@/lib/api/services/pri';
import { CompanySearchResult } from '@/lib/types/company';

export const useSearch = () => {
  const [query, setQuery] = useState('');

  const companiesQuery = useQuery({
    queryKey: ['companies'],
    queryFn: companyService.getAllCompanies,
  });

  const priQuery = useQuery({
    queryKey: ['priList'],
    queryFn: priService.getAllPRI,
  });

  const allItems = useMemo(() => {
    const companies: CompanySearchResult[] = (companiesQuery.data || []).map((c) => ({
      ObjectId: c.ObjectId,
      LongName: c.CPYLongName,
      ShortName: c.CPYLongName,
      Type: 'company' as const,
    }));

    const pris: CompanySearchResult[] = (priQuery.data || []).map((p) => ({
      ObjectId: p.IndividualRisksPole_Code,
      LongName: p.IndividualRisksPole_Name,
      Type: 'pri' as const,
    }));

    return [...companies, ...pris];
  }, [companiesQuery.data, priQuery.data]);

  const filteredItems = useMemo(() => {
    if (!query) return [];
    const lowerQuery = query.toLowerCase();
    return allItems.filter(
      (item) =>
        item.LongName?.toLowerCase().includes(lowerQuery) ||
        item.ShortName?.toLowerCase().includes(lowerQuery) ||
        item.ObjectId?.includes(lowerQuery)
    );
  }, [allItems, query]);

  return {
    query,
    setQuery,
    results: filteredItems,
    isLoading: companiesQuery.isLoading || priQuery.isLoading,
  };
};

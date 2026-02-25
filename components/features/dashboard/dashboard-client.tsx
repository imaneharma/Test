'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThemeToggle } from '@/components/atoms/theme-toggle';
import { ThemePaletteSelect } from '@/components/atoms/theme-palette-select';
import { SearchAnalysisView } from '@/components/features/search-analysis/search-view';
import { LoadingSpinner } from '@/components/atoms/loading-spinner';
import { companyService } from '@/lib/api/services/company';
import { priService } from '@/lib/api/services/pri';

export function DashboardClient() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [priList, setPriList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [companiesData, priData] = await Promise.all([
          companyService.getAllCompanies(),
          priService.getAllPRI(),
        ]);
        setCompanies(companiesData);
        setPriList(priData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
        console.error('Error fetching search data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-destructive mb-2">Error</h2>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SearchAnalysisView 
        companies={companies}
        priList={priList}
      />
    </div>
  );
}

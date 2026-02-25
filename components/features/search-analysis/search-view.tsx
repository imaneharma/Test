'use client';

import React, { useState, useMemo } from 'react';
import { SearchBar } from '@/components/molecules/search-bar';
import { CompanyView } from '@/components/features/search-analysis/company-view';
import { PRIView } from '@/components/features/search-analysis/pri-view';
import { CPHView } from '@/components/features/search-analysis/cph-view';
import { createSearchItems, SearchItem } from '@/lib/utils/search-formatter';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NewsList } from '@/components/features/company/news/news-list';
import { NewsRecapDisplay } from '@/components/features/company/news/news-recap';
import { useCompanyData } from '@/lib/hooks/use-company-data';
import { LoadingSpinner } from '@/components/atoms/loading-spinner';
import { CompanyListItem, PRIInfo } from '@/lib/types/pri-cph';
import { AuditTrailDashboard } from '@/components/features/company/cards/audit-trail';

interface SearchAnalysisViewProps {
  companies: CompanyListItem[];
  priList: PRIInfo[];
}

export function SearchAnalysisView({ companies, priList }: SearchAnalysisViewProps) {
  const [selected, setSelected] = useState<SearchItem | null>(null);

  const searchItems = useMemo(() => {
    return createSearchItems(companies);
  }, [companies]);

  const handleSelect = (item: SearchItem) => {
    setSelected(item);
  };

  const handleCPHClick = (cphRef: string) => {
    const cphItem = searchItems.find(item => item.type === 'cph' && item.cphRef === cphRef);
    if (cphItem) {
      setSelected(cphItem);
    }
  };

  const handlePRIClick = (priCode: string) => {
    const priItem = searchItems.find(item => item.type === 'pri' && item.priCode === priCode);
    if (priItem) {
      setSelected(priItem);
    }
  };

  // Listen for saved-selected events (dispatched by the saved-dropdown)
  React.useEffect(() => {
    function onSavedSelected(e: any) {
      const { type, key } = e?.detail || {};
      if (!type || !key) return;
      if (type === 'company') {
        // Try both id and ricosId for robust matching
        let companyItem = searchItems.find(item => item.type === 'company' && (item.id === key || item.ricosId === key));
        if (companyItem) setSelected(companyItem);
      }
      if (type === 'cph') {
        const cphItem = searchItems.find(item => item.type === 'cph' && item.cphRef === key);
        if (cphItem) setSelected(cphItem);
      }
      if (type === 'pri') {
        const priItem = searchItems.find(item => item.type === 'pri' && item.priCode === key);
        if (priItem) setSelected(priItem);
      }
    }

    window.addEventListener('saved-selected', onSavedSelected as EventListener);

    // On mount, also check URL params
    const params = new URLSearchParams(window.location.search);
    const t = params.get('savedType');
    const k = params.get('savedKey');
    if (t && k) {
      window.dispatchEvent(new CustomEvent('saved-selected', { detail: { type: t, key: k } }));
    }

    return () => window.removeEventListener('saved-selected', onSavedSelected as EventListener);
  }, [searchItems]);

  const ricosId = selected?.type === 'company' ? (selected.ricosId || null) : null;
  const { company, esData, auditTrail, news, recaps, isLoading, error } = useCompanyData(ricosId, companies);

  if (selected?.type === 'pri' && selected.priCode) {
    return (
      <>
        <header className="border-b bg-background sticky top-0 z-50">
          <div className="w-full px-6 py-3 flex items-center gap-4">
            <h1 className="text-xl font-bold whitespace-nowrap">Early Detection Portal</h1>
            <div className="flex-1 w-full">
              <SearchBar items={searchItems} onSelect={handleSelect} />
            </div>
            <div className="flex-shrink-0">
              {/* Saved items dropdown (right side) */}
              {/* eslint-disable-next-line @typescript-eslint/ban-ts-comment */}
              {/* @ts-ignore-next */}
              {typeof window !== 'undefined' && (require('@/components/molecules/saved-dropdown').default ? require('@/components/molecules/saved-dropdown').default() : null)}
            </div>
          </div>
        </header>
        <main className="w-full flex-1">
            <PRIView
              priId={selected.priCode}
              companies={companies}
              priInfoList={priList}
              onCompanySelect={(ricosId: string) => {
                const companyItem = searchItems.find(item => item.type === 'company' && item.ricosId === String(ricosId));
                if (companyItem) setSelected(companyItem);
              }}
            />
        </main>
      </>
    );
  }

  const resolveCphName = (item: SearchItem | null) => {
    if (!item) return '';
    if (item.name) return item.name;
    const parts = item.displayLabel.split(' - ');
    return parts.length > 1 ? parts.slice(1).join(' - ').trim() : item.displayLabel;
  };

  if (selected?.type === 'cph' && selected.cphRef) {
    return (
      <>
        <header className="border-b bg-background sticky top-0 z-50">
          <div className="px-6 py-3 flex items-center gap-4">
            <h1 className="text-xl font-bold">Early Detection Portal</h1>
            <div className="flex-1 w-full">
              <SearchBar items={searchItems} onSelect={handleSelect} />
            </div>
            <div className="flex-shrink-0">
              {/* Saved items dropdown (right side) */}
              {/* @ts-ignore-next */}
              {typeof window !== 'undefined' && (require('@/components/molecules/saved-dropdown').default ? require('@/components/molecules/saved-dropdown').default() : null)}
            </div>
          </div>
        </header>
        <main className="flex-1">
          <CPHView
            cphRef={selected.cphRef}
            companiesSource={companies}
            cphNameHint={resolveCphName(selected)}
            onCompanySelect={(ricosId: string) => {
              const companyItem = searchItems.find(item => item.type === 'company' && item.ricosId === String(ricosId));
              if (companyItem) setSelected(companyItem);
            }}
          />
        </main>
      </>
    );
  }

  const showCompanyCards = selected?.type === 'company' && Boolean(company);

  return (
    <>
      <header className="border-b bg-background sticky top-0 z-50">
        <div className="px-6 py-3 flex items-center gap-4">
          <h1 className="text-xl font-bold">Early Detection Portal</h1>
          <div className="flex-1 w-full">
            <SearchBar items={searchItems} onSelect={handleSelect} />
          </div>
          <div className="flex-shrink-0">
            {/* Saved items dropdown (right side) */}
            {/* @ts-ignore-next */}
            {typeof window !== 'undefined' && (require('@/components/molecules/saved-dropdown').default ? require('@/components/molecules/saved-dropdown').default() : null)}
          </div>
        </div>
      </header>
      <main className="flex-1 p-6">
        <div className="space-y-4">
          {showCompanyCards && auditTrail && auditTrail.length > 0 && (
            <AuditTrailDashboard data={auditTrail} esData={esData} />
          )}
          
          <div className="grid gap-4 lg:grid-cols-2 lg:grid-rows-2">
            <div className={`max-h-[450px] w-full flex flex-col gap-4 bg-card p-4 ${showCompanyCards ? 'lg:row-span-2' : 'lg:col-span-2'}`}>
              <div className="flex-1 overflow-auto">
                {isLoading && <LoadingSpinner />}
                {error && (
                  <div className="text-center text-destructive p-4">
                    Error loading company data
                  </div>
                )}
                {selected?.type === 'company' && company && (
                  <CompanyView company={company} onCPHClick={handleCPHClick} onPRIClick={handlePRIClick} auditTrail={auditTrail} esData={esData} />
                )}
                {!selected && (
                  <div className="text-center text-muted-foreground p-6">
                    Search for a company, PRI, or CPH to get started
                  </div>
                )}
              </div>
            </div>

            {showCompanyCards && (
              <>
                <div className="max-h-[450px] w-full flex flex-col gap-4 bg-card p-4 lg:row-span-2">
                  <NewsSection selected={selected} news={news} recaps={recaps} isLoading={isLoading} />
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

interface NewsSectionProps {
  selected: SearchItem | null;
  news: any[];
  recaps: any[];
  isLoading: boolean;
}

function NewsSection({ selected, news, recaps, isLoading }: NewsSectionProps) {
  if (!selected) {
    return (
        <div className="text-center text-muted-foreground p-6">
          Select a company to view news
        </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col h-full gap-4">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4 overflow-hidden">
      <Tabs defaultValue="news" className="flex-1 flex flex-col overflow-hidden min-h-0">
        <TabsList className="flex-shrink-0">
          <TabsTrigger value="news">News ({news.length})</TabsTrigger>
          <TabsTrigger value="recap">Recap</TabsTrigger>
        </TabsList>
        <TabsContent value="news" className="flex-1 overflow-hidden mt-1">
          <NewsList news={news} />
        </TabsContent>
        <TabsContent value="recap" className="flex-1 overflow-hidden mt-2">
          <NewsRecapDisplay recaps={recaps} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

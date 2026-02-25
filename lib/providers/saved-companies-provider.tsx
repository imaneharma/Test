"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as userPtfService from '@/lib/api/services/user-ptf';
import { companyService } from '@/lib/api/services/company';
import { priService } from '@/lib/api/services/pri';
import { CompanySearchResult } from '@/lib/types/company';
import { PRIInfo } from '@/lib/types/pri';

export interface SavedItem {
  Id?: number;
  Key: string;
  Label: string;
  Rank?: number;
  RicosId?: string;
  Type?: string;
  Metadata?: Record<string, string>;
}

interface RawSavedItem {
  Id?: number;
  Key?: string;
  Label?: string;
  Ricos?: string;
  RicosId?: string;
  ricosId?: string;
  RicosLabel?: string;
  DisplayName?: string;
  Rank?: number;
  [key: string]: unknown;
}

interface SavedCompaniesContextValue {
  saved: SavedItem[];
  refresh: () => Promise<void>;
  add: (item: { type: string; key: string; label: string }) => Promise<void>;
  remove: (key: string) => Promise<void>;
  reorder: (items: SavedItem[]) => Promise<void>;
}

const SavedCompaniesContext = createContext<SavedCompaniesContextValue | null>(null);

type CompanyIndexes = {
  byObjectId: Record<string, CompanySearchResult>;
  byCpy: Record<string, CompanySearchResult>;
  cphNames: Record<string, string>;
};

const normalizeKey = (value: string | number | null | undefined) => String(value ?? '').trim();
const stripLeadingZeros = (value: string) => {
  if (!value) return value;
  const stripped = value.replace(/^0+/, '');
  return stripped.length ? stripped : value;
};

const buildCompanyIndexes = (companies: CompanySearchResult[]): CompanyIndexes => {
  const indexes: CompanyIndexes = { byObjectId: {}, byCpy: {}, cphNames: {} };
  companies.forEach((company) => {
    const objectId = normalizeKey(company.ObjectId);
    if (objectId) {
      indexes.byObjectId[objectId] = company;
      indexes.byObjectId[stripLeadingZeros(objectId)] = company;
    }
    const cpy = normalizeKey(company.CPY);
    if (cpy) {
      indexes.byCpy[cpy] = company;
      indexes.byCpy[stripLeadingZeros(cpy)] = company;
    }
    const cphRef = normalizeKey(company.CPH_Reference);
    if (cphRef && !indexes.cphNames[cphRef]) {
      const cphName = company.GPE_ShortName || company.CPYLongName || company.ORG_NAME || company.LongName || company.ShortName || '';
      if (cphName) {
        indexes.cphNames[cphRef] = cphName;
        indexes.cphNames[stripLeadingZeros(cphRef)] = cphName;
      }
    }
  });
  return indexes;
};

export function SavedCompaniesProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const companyCacheRef = useRef<CompanySearchResult[] | null>(null);
  const companyIndexesRef = useRef<CompanyIndexes | null>(null);
  const companyPromiseRef = useRef<Promise<CompanySearchResult[]> | null>(null);
  const priLookupRef = useRef<Record<string, PRIInfo> | null>(null);
  const priPromiseRef = useRef<Promise<PRIInfo[]> | null>(null);

  const ensureCompanyIndexes = useCallback(async () => {
    if (companyIndexesRef.current) return companyIndexesRef.current;
    if (!companyPromiseRef.current) {
      companyPromiseRef.current = companyService.getAllCompanies()
        .then((companies) => {
          companyCacheRef.current = companies ?? [];
          companyIndexesRef.current = buildCompanyIndexes(companyCacheRef.current);
          return companyCacheRef.current;
        })
        .catch((error) => {
          console.warn('[SavedCompaniesProvider] Failed to load companies', error);
          companyCacheRef.current = [];
          companyIndexesRef.current = { byObjectId: {}, byCpy: {}, cphNames: {} };
          return [];
        })
        .finally(() => {
          companyPromiseRef.current = null;
        });
    }
    await companyPromiseRef.current;
    return companyIndexesRef.current;
  }, []);

  const ensurePriLookup = useCallback(async () => {
    if (priLookupRef.current) return priLookupRef.current;
    if (!priPromiseRef.current) {
      priPromiseRef.current = priService.getAllPRI()
        .then((priList) => {
          const map = (priList ?? []).reduce<Record<string, PRIInfo>>((acc, pri) => {
            const code = normalizeKey(pri.IndividualRisksPole_Code).toUpperCase();
            if (code) acc[code] = pri;
            return acc;
          }, {});
          priLookupRef.current = map;
          return priList ?? [];
        })
        .catch((error) => {
          console.warn('[SavedCompaniesProvider] Failed to load PRI list', error);
          priLookupRef.current = {};
          return [];
        })
        .finally(() => {
          priPromiseRef.current = null;
        });
    }
    await priPromiseRef.current;
    return priLookupRef.current;
  }, []);

  const getCompanyMatch = useCallback((key: string): CompanySearchResult | undefined => {
    const indexes = companyIndexesRef.current;
    if (!indexes) return undefined;
    const normalized = normalizeKey(key);
    if (!normalized) return undefined;
    const stripped = stripLeadingZeros(normalized);
    return indexes.byObjectId[normalized] || indexes.byObjectId[stripped] || indexes.byCpy[normalized] || indexes.byCpy[stripped];
  }, []);

  const buildCompanyLabel = useCallback((key: string, raw: RawSavedItem) => {
    const company = getCompanyMatch(key);
    if (company) {
      return company.CPYLongName || company.LongName || company.ORG_NAME || company.ShortName || `Company ${key}`;
    }
    const fallback = raw?.CPYLongName || raw?.LongName || raw?.ORG_NAME || raw?.ShortName;
    return fallback ? String(fallback) : `Company ${key}`;
  }, [getCompanyMatch]);

  const buildCphLabel = useCallback((key: string, raw: RawSavedItem) => {
    const indexes = companyIndexesRef.current;
    const normalized = normalizeKey(key);
    const stripped = stripLeadingZeros(normalized);
    const lookupName = indexes?.cphNames[normalized] || indexes?.cphNames[stripped];
    const fallback = raw?.GPE_ShortName || raw?.ShortName || raw?.LongName || raw?.CPH_Name;
    const name = lookupName || (fallback ? String(fallback) : '');
    const displayRef = normalized || stripped || key;
    return name ? `CPH${displayRef} - ${name}` : `CPH${displayRef || key || ''}`;
  }, []);

  const buildPriLabel = useCallback((key: string) => {
    const lookup = priLookupRef.current;
    const normalized = normalizeKey(key).toUpperCase();
    const pri = lookup?.[normalized];
    if (pri) {
      return `PRI${pri.IndividualRisksPole_Code} - ${pri.IndividualRisksPole_Name}`;
    }
    return `PRI${key}`;
  }, []);

  const refresh = useCallback(async () => {
    try {
      await Promise.all([ensureCompanyIndexes(), ensurePriLookup()]);
      const res = await userPtfService.getEDUserPtf({});
      const payload = res as { data?: RawSavedItem[] } | RawSavedItem[] | undefined;
      const list: RawSavedItem[] = Array.isArray(payload)
        ? payload
        : (Array.isArray(payload?.data) ? payload.data : []);
      const normalized = list.map((s, idx) => {
        const ricos = (s.RicosId || s.Ricos || s.ricosId || '') as string;
        const [typeRaw, keyRaw] = (typeof ricos === 'string' && ricos.includes('::'))
          ? ricos.split('::')
          : ['company', ricos || String(s.RicosId || s.Key || '')];
        const type = (typeRaw || 'company').toLowerCase();
        const candidateKey = String(keyRaw || s.Key || '').trim();
        const key = candidateKey || stripLeadingZeros(ricos) || ricos || `${type}-${idx + 1}`;
        const baseLabel = String(s.Label || s.RicosLabel || s.DisplayName || '') || undefined;
        let label: string;
        let metadata: Record<string, string> | undefined;
        if (type === 'cph') {
          label = buildCphLabel(key, s);
        } else if (type === 'pri') {
          const priName = typeof s.PRI_Name === 'string' ? s.PRI_Name : undefined;
          if (priName) {
            label = `PRI${key} - ${priName}`;
          } else {
            label = buildPriLabel(key);
          }
        } else {
          label = buildCompanyLabel(key, s) || baseLabel || key;
          const match = getCompanyMatch(key);
          if (match?.CPH_Reference) {
            metadata = { ...(metadata || {}), cphRef: String(match.CPH_Reference), cphName: match.GPE_ShortName || '' };
          }
          if (match?.CPYLongName || match?.LongName) {
            metadata = { ...(metadata || {}), companyName: match.CPYLongName || match.LongName || '' };
          }
        }
        return {
          Id: s.Id,
          Key: key,
          Label: label,
          Rank: s.Rank ?? idx + 1,
          RicosId: ricos,
          Type: type,
          Metadata: metadata,
        } as SavedItem;
      });
      setSaved(normalized);
    } catch (err) {
      console.error('Failed to fetch saved items', err);
    }
  }, [ensureCompanyIndexes, ensurePriLookup, buildCompanyLabel, buildCphLabel, buildPriLabel, getCompanyMatch]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function add(item: { type: string; key: string; label: string }) {
    try {
      // compute next rank
      const nextRank = (saved?.length ?? 0) + 1;
      // Persist a composite RicosId so backend can store a distinguishable id
      const ricosId = `${item.type}::${item.key}`;
      await userPtfService.insertEDUserPtf({ RicosId: ricosId, Rank: nextRank, Label: item.label });
      // Optimistically update local state
  setSaved(prev => [...prev, { Key: item.key, Label: item.label, Rank: nextRank, RicosId: ricosId, Type: item.type }]);
    } catch (err) {
      console.error('Failed to add saved item', err);
      throw err;
    }
  }

  async function remove(key: string) {
    try {
      // Find the stored RicosId for this key
      const existing = saved.find(s => s.Key === key);
      const ricosId = existing?.RicosId ?? `company::${key}`;
      await userPtfService.deleteEDUserPtf({ RicosId: ricosId });
      setSaved(prev => prev.filter(p => p.Key !== key));
    } catch (err) {
      console.error('Failed to remove saved item', err);
      throw err;
    }
  }

  async function reorder(items: SavedItem[]) {
    try {
      // Persist each item's rank via UpdateED_User_Ptf
      await Promise.all(items.map((it, idx) =>
        userPtfService.updateEDUserPtf({ RicosId: it.RicosId ?? `${'company'}::${it.Key}`, Rank: idx + 1, Id: it.Id ?? null })
      ));
      setSaved(items.map((it, idx) => ({ ...it, Rank: idx + 1 })));
    } catch (err) {
      console.error('Failed to reorder saved items', err);
      throw err;
    }
  }

  const value: SavedCompaniesContextValue = {
    saved,
    refresh,
    add,
    remove,
    reorder,
  };

  return (
    <SavedCompaniesContext.Provider value={value}>
      {children}
    </SavedCompaniesContext.Provider>
  );
}

export function useSavedCompanies() {
  const ctx = useContext(SavedCompaniesContext);
  if (!ctx) throw new Error('useSavedCompanies must be used within SavedCompaniesProvider');
  return ctx;
}

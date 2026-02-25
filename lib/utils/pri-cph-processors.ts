import { CompanyESDetails, CompanyEDDetails } from '@/lib/types/pri-cph';
import { ESData, EDData, EDAuditTrail } from '@/lib/types/company';


export function processESData(esData: ESData[]): { companies: CompanyESDetails[]; averageProbability: number } {
  const companyProbabilities: Record<string, { ricosId: string; probability: number; companyName: string }> = {};

  for (const item of esData) {
    const ricosId = String(item.RicosId || '');
    const variableName = item.VariableName || '';

    if (!companyProbabilities[ricosId]) {
      companyProbabilities[ricosId] = {
        ricosId,
        probability: 0,
        companyName: '',
      };
    }

    if (variableName === 'Probability') {
      companyProbabilities[ricosId].probability = parseFloat(item.ValueFloat || '0');
    }
  }

  const companiesList = Object.values(companyProbabilities);
  const top10Companies = companiesList
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 10);

  const averageProbability = top10Companies.length > 0
    ? top10Companies.reduce((sum, comp) => sum + comp.probability, 0) / top10Companies.length
    : 0;

  return {
    companies: top10Companies,
    averageProbability,
  };
}

export function processEDData(edData: EDData[]): { companies: CompanyEDDetails[]; averagePriority: number } {
  const companyPriorities: CompanyEDDetails[] = [];

  for (const item of edData) {
    const ricosId = String(item.RicosId || '');
    const priorityLevel = item.Total?.FloatValue || 0;

    if (priorityLevel > 0) {
      companyPriorities.push({
        ricosId,
        priorityLevel,
        companyName: '',
      });
    }
  }

  const top10Companies = companyPriorities
    .sort((a, b) => b.priorityLevel - a.priorityLevel)
    .slice(0, 10);

  const averagePriority = top10Companies.length > 0
    ? top10Companies.reduce((sum, comp) => sum + comp.priorityLevel, 0) / top10Companies.length
    : 0;

  return {
    companies: top10Companies,
    averagePriority,
  };
}

export function processEDAuditTrails(auditTrails: EDAuditTrail[]): EDAuditTrail[] {
  return auditTrails;
}

export interface AggregatedAuditTrail {
  Score: number;
  AsOfDate: string;
  MaxMacroCat: string;
  Tocade_AlternativeSignals: number;
  Tocade_CDS: number;
  Tocade_DynamicNOF: number;
  Tocade_Early_Warning: number;
  Tocade_EarlySignal: number;
  Tocade_Equity: number;
  Tocade_ext_rating_Eplus: number;
  Tocade_ExternalRating: number;
  Tocade_FinancialsRatios: number;
  Tocade_Forbearance: number;
  Tocade_Fraude_1: number;
  Tocade_InternalIndicators: number;
  Tocade_Market: number;
  Tocade_News_Digimind: number;
  Tocade_notch_gap: number;
  Tocade_outlook_change: number;
  Tocade_SectorIndicators: number;
  Tocade_Utilizations: number;
  Var_CDS_1d_abs: number;
  Var_CDS_1w_abs: number;
  Var_CDS_1m_abs: number;
  Var_CDS_1q_abs: number;
  Var_CDS_1y_abs: number;
  Var_CDS_1d: number;
  Var_CDS_1w: number;
  Var_CDS_1m: number;
  Var_CDS_1q: number;
  Var_CDS_1y: number;
  Var_Equity_1d: number;
  Var_Equity_1w: number;
  Var_Equity_1m: number;
  Var_Equity_1q: number;
  Var_Equity_1y: number;
  Trade_Date_CDS: string;
}

type AggregateType = 'mean' | 'max' | 'min';

export function aggregateAuditTrails(
  auditTrails: EDAuditTrail[],
  aggregateType: AggregateType = 'mean'
): AggregatedAuditTrail | null {
  if (!auditTrails || auditTrails.length === 0) {
    return null;
  }

  const numericFields = [
    'Score',
    'Tocade_AlternativeSignals',
    'Tocade_CDS',
    'Tocade_DynamicNOF',
    'Tocade_Early_Warning',
    'Tocade_EarlySignal',
    'Tocade_Equity',
    'Tocade_ext_rating_Eplus',
    'Tocade_ExternalRating',
    'Tocade_FinancialsRatios',
    'Tocade_Forbearance',
    'Tocade_Fraude_1',
    'Tocade_InternalIndicators',
    'Tocade_Market',
    'Tocade_News_Digimind',
    'Tocade_notch_gap',
    'Tocade_outlook_change',
    'Tocade_SectorIndicators',
    'Tocade_Utilizations',
    'Var_CDS_1d_abs',
    'Var_CDS_1w_abs',
    'Var_CDS_1m_abs',
    'Var_CDS_1q_abs',
    'Var_CDS_1y_abs',
    'Var_CDS_1d',
    'Var_CDS_1w',
    'Var_CDS_1m',
    'Var_CDS_1q',
    'Var_CDS_1y',
    'Var_Equity_1d',
    'Var_Equity_1w',
    'Var_Equity_1m',
    'Var_Equity_1q',
    'Var_Equity_1y',
  ];

  const aggregated: Record<string, number> = {};

  for (const field of numericFields) {
    const values = auditTrails
      .map((trail) => parseFloat((trail as any)[field]) || 0)
      .filter((val) => !isNaN(val));

    if (values.length === 0) {
      aggregated[field] = 0;
      continue;
    }

    if (aggregateType === 'mean') {
      aggregated[field] = values.reduce((sum, val) => sum + val, 0) / values.length;
    } else if (aggregateType === 'max') {
      aggregated[field] = Math.max(...values);
    } else if (aggregateType === 'min') {
      aggregated[field] = Math.min(...values);
    }
  }

  const latestDate = auditTrails
    .map((trail) => trail.AsOfDate)
    .filter(Boolean)
    .sort()
    .reverse()[0] || '';

  const mostCommonCategory = auditTrails
    .map((trail) => trail.MaxMacroCat)
    .filter(Boolean)
    .sort((a, b) =>
      auditTrails.filter((t) => t.MaxMacroCat === b).length -
      auditTrails.filter((t) => t.MaxMacroCat === a).length
    )[0] || '';

  const latestTradeDate = auditTrails
    .map((trail) => trail.Trade_Date_CDS)
    .filter(Boolean)
    .sort()
    .reverse()[0] || '';

  return {
    Score: aggregated.Score || 0,
    AsOfDate: latestDate,
    MaxMacroCat: mostCommonCategory,
    Tocade_AlternativeSignals: aggregated.Tocade_AlternativeSignals || 0,
    Tocade_CDS: aggregated.Tocade_CDS || 0,
    Tocade_DynamicNOF: aggregated.Tocade_DynamicNOF || 0,
    Tocade_Early_Warning: aggregated.Tocade_Early_Warning || 0,
    Tocade_EarlySignal: aggregated.Tocade_EarlySignal || 0,
    Tocade_Equity: aggregated.Tocade_Equity || 0,
    Tocade_ext_rating_Eplus: aggregated.Tocade_ext_rating_Eplus || 0,
    Tocade_ExternalRating: aggregated.Tocade_ExternalRating || 0,
    Tocade_FinancialsRatios: aggregated.Tocade_FinancialsRatios || 0,
    Tocade_Forbearance: aggregated.Tocade_Forbearance || 0,
    Tocade_Fraude_1: aggregated.Tocade_Fraude_1 || 0,
    Tocade_InternalIndicators: aggregated.Tocade_InternalIndicators || 0,
    Tocade_Market: aggregated.Tocade_Market || 0,
    Tocade_News_Digimind: aggregated.Tocade_News_Digimind || 0,
    Tocade_notch_gap: aggregated.Tocade_notch_gap || 0,
    Tocade_outlook_change: aggregated.Tocade_outlook_change || 0,
    Tocade_SectorIndicators: aggregated.Tocade_SectorIndicators || 0,
    Tocade_Utilizations: aggregated.Tocade_Utilizations || 0,
    Var_CDS_1d_abs: aggregated.Var_CDS_1d_abs || 0,
    Var_CDS_1w_abs: aggregated.Var_CDS_1w_abs || 0,
    Var_CDS_1m_abs: aggregated.Var_CDS_1m_abs || 0,
    Var_CDS_1q_abs: aggregated.Var_CDS_1q_abs || 0,
    Var_CDS_1y_abs: aggregated.Var_CDS_1y_abs || 0,
    Var_CDS_1d: aggregated.Var_CDS_1d || 0,
    Var_CDS_1w: aggregated.Var_CDS_1w || 0,
    Var_CDS_1m: aggregated.Var_CDS_1m || 0,
    Var_CDS_1q: aggregated.Var_CDS_1q || 0,
    Var_CDS_1y: aggregated.Var_CDS_1y || 0,
    Var_Equity_1d: aggregated.Var_Equity_1d || 0,
    Var_Equity_1w: aggregated.Var_Equity_1w || 0,
    Var_Equity_1m: aggregated.Var_Equity_1m || 0,
    Var_Equity_1q: aggregated.Var_Equity_1q || 0,
    Var_Equity_1y: aggregated.Var_Equity_1y || 0,
    Trade_Date_CDS: latestTradeDate,
  };
}

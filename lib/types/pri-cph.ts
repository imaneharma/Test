import { NewsItem, NewsRecap } from '@/lib/types/company';

export interface PRIInfo {
  IndividualRisksPole_Code: string;
  CPYInternalRatings_FinalInternalRating: string;
  oldest_rating: string;
  newest_rating: string;
  EW_rate_pct: number;
  USS_rate_pct: number;
  Default_rate_pct: number;
  Article_8_rate_pct: number;
  Not_Flagged_rate_pct: number;
  revenues_sum: number;
  asofdate: string;
  CutOff: string;
  Workspace: string;
  company_count?: number;
}

export interface CompanyESDetails {
  ricosId: string;
  companyName: string;
  probability: number;
}

export interface CompanyEDDetails {
  ricosId: string;
  companyName: string;
  priorityLevel: number;
}

export interface AggregateData {
  companies: CompanyListItem[];
  esData: {
    companies: CompanyESDetails[];
    averageProbability: number;
  } | null;
  esRaw?: import('./company').ESData[] | null;
  edData: {
    companies: CompanyEDDetails[];
    averagePriority: number;
  } | null;
  edRaw?: import('./company').EDData[] | null;
  auditTrails: any[];
  news: NewsItem[];
  recaps: NewsRecap[];
}

export interface PRIData extends AggregateData {
  priInfo: PRIInfo | null;
}

export interface CPHData extends AggregateData {
  cphCode: string;
  cphName: string;
}

export interface CompanyListItem {
  ObjectId: string;
  CPY: string;
  CPYLongName: string;
  ORG_ID: string;
  ORG_NAME: string;
  PRI: string;
  CPH_Reference: string;
  GPE_ShortName: string;
}

export const PRI_MAPPING: Record<string, { FR: string; UK: string }> = {
  "11": { FR: "IF - BANQUES, BANQUES D'INVESTISSEMENT", UK: "FI - BANKS, INVESTMENT BANKS" },
  "12": { FR: "IF - ASSURANCE", UK: "FI - INSURANCE" },
  "13": { FR: "IF - AUTORITES TERRITORIALES ETRANGERES - ENTITES SUPRANATIONALES", UK: "FI - FOREIGN LOCAL AUTHORITIES - SUPRANATIONAL ENTITIES" },
  "14": { FR: "IF - INSTITUTIONS FINANCIERES NON BANCAIRES, BROKERS", UK: "FI - NON BANKS FINANCIAL INSTITUTIONS, BROKERS" },
  "15": { FR: "IF - FONDS / HEDGE FUNDS", UK: "FI - FUNDS / HEDGE FUNDS" },
  "16": { FR: "IF - INTRAGROUPE", UK: "FI - INTRAGROUP" },
  "17": { FR: "IF - RISQUES SOUVERAINS", UK: "FI - SOVEREIGN RISKS" },
  "20": { FR: "AMERIQUE", UK: "AMERICA" },
  "21": { FR: "ASIE", UK: "ASIA" },
  "22": { FR: "EUROPE - MOYEN ORIENT - AFRIQUE", UK: "EUROPE - MIDDLE EAST - AFRICA" },
  "23": { FR: "CHIMIE - MINES - METAUX", UK: "CHEMICALS - METALS - MINING" },
  "24": { FR: "CORPORATE / PETROLE - GAZ", UK: "CORPORATE / OIL - GAS" },
  "25": { FR: "PROJET PETROLE GAZ", UK: "PROJECT - OIL & GAS" },
  "26": { FR: "RBL", UK: "RBL" },
  "27": { FR: "NEGOCE", UK: "TRADE COMMODITIES" },
  "28": { FR: "TITRISATION", UK: "SECURITIZATION" },
  "29": { FR: "AUTO", UK: "AUTO" },
  "30": { FR: "CORPORATE / ELECTRICITE", UK: "CORPORATE / POWER" },
  "31": { FR: "PROJET INFRASTRUCTURE", UK: "PROJECT INFRASTRUCTURE" },
  "32": { FR: "PROJET MINES METAUX", UK: "PROJECT METALS MINING" },
  "33": { FR: "PROJET ELECTRICITE", UK: "PROJECT POWER" },
  "40": { FR: "TITRISATION", UK: "SECURITIZATION" },
  "41": { FR: "MARITIME", UK: "MARITIME" },
  "42": { FR: "AERO - RAIL", UK: "AERO RAIL" },
  "43": { FR: "IMMOBILIER", UK: "REAL ESTATE" },
  "44": { FR: "PROJET / PETROLE - GAZ", UK: "PROJECT / OIL - GAS" },
  "45": { FR: "Financements structurés / Immobilier", UK: "Structured Finance/ Real Estate" },
  "46": { FR: "NEGOCE", UK: "TRADE COMMODITIES" },
  "47": { FR: "TMT", UK: "TMT" },
  "48": { FR: "LBO", UK: "LBO" },
  "60": { FR: "France / LFC secteurs diversifiés", UK: "France / LFC Diversified sectors" },
  "61": { FR: "France / DRF Collectivités publiques", UK: "France / LFC Public Authorities" },
  "62": { FR: "France / DRF Corporates", UK: "France / DRF Corporates" },
  "63": { FR: "FRANCE / AGRO - ETI DIVERSIFIEES", UK: "FRANCE / AGRO - DIVERSIFED SME" },
  "64": { FR: "FR / DISTRIBUTION - BIENS DE CONSOMMATION - BtoC", UK: "FR / RETAIL - CONSUMER GOODS - BtoC" },
  "65": { FR: "FR / BTP - UTILITIES - BIENS EQUIPEMENT - BtoB", UK: "FR / CONSTRUCTION - UTILITIES - CAPITAL GOODS - BtoB" },
  "66": { FR: "FR / FAMILY OFFICE - LUXE - SANTE - LOISIRS", UK: "FR / FAMILY OFFICE - LUXURY - HEALTHCARE - LEISURE" },
  "70": { FR: "AFFAIRES SENSIBLES (obsolète)", UK: "SUBSTANDARD ASSETS (obsolete)" },
  "71": { FR: "AFFAIRES SENSIBLES - DAS GESTION DELEGUEE", UK: "SUBSTANDARD ASSETS - DAS DELEGATED MANAGEMENT" },
  "72": { FR: "AFFAIRES SENSIBLES - DAS WORK OUT", UK: "SUBSTANDARD ASSETS - DAS WORK OUT" },
  "73": { FR: "AFFAIRES SENSIBLES - AUTRES", UK: "SUBSTANDARD ASSETS - OTHERS" },
  "90": { FR: "A définir", UK: "To be defined" },
  "AI": { FR: "CLIENTS SUIVIS PAR PAI", UK: "PAI SCOPE CLIENTS" },
  "PB": { FR: "BANQUE PRIVEE", UK: "PRIVATE BANKING" }
};

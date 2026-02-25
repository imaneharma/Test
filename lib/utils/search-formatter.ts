export const PRI_MAPPING: Record<string, { FR: string; UK: string }> = {
  "11": { FR: "IF - BANQUES, BANQUES D'INVESTISSEMENT", UK: "FI - BANKS,  INVESTMENT BANKS" },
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

export interface SearchItem {
  id: string;
  displayLabel: string;
  name?: string;
  ricosId?: string;
  priCode?: string;
  cphRef?: string;
  type: 'company' | 'pri' | 'cph';
}

function getRicosPrefix(company: any): string {
  const objectId = company.ObjectId;
  const cpy = company.CPY;
  const orgId = company.ORG_ID;

  const objectIdStr = String(objectId);
  const isObjectIdValid = objectId && !objectIdStr.endsWith('None') && !objectIdStr.toLowerCase().includes('nan');
  
  const cpyStr = String(cpy);
  const isCpyValid = cpy && !cpyStr.endsWith('None') && !cpyStr.toLowerCase().includes('nan');

  if (isObjectIdValid) {
    return `INT${objectId}`;
  }
  if (isCpyValid) {
    return `INT${cpy}`;
  }
  if (orgId) {
    return `S&P${orgId}`;
  }
  return 'INT';
}

function formatCompanyLabel(company: any, ricosPrefix: string): string {
  const companyName = company.CPYLongName || company.ORG_NAME || '';
  let label = `${ricosPrefix} - ${companyName}`;

  if (company.CPH_Reference) {
    label += ` - CPH${company.CPH_Reference}`;
    if (company.GPE_ShortName) {
      label += ` - ${company.GPE_ShortName}`;
    }
  }

  return label;
}

function getUniquePRIs(companies: any[]): string[] {
  const pris = new Set<string>();
  companies.forEach(company => {
    if (company.PRI) {
      pris.add(String(company.PRI));
    }
  });
  return Array.from(pris).sort();
}

function getUniqueCPHs(companies: any[]): Map<string, string> {
  const cphs = new Map<string, string>();
  companies.forEach(company => {
    if (company.CPH_Reference) {
      const cphRef = String(company.CPH_Reference);
      if (!cphs.has(cphRef) && company.GPE_ShortName) {
        cphs.set(cphRef, company.GPE_ShortName);
      }
    }
  });
  return cphs;
}

function formatPRILabel(priCode: string): string {
  if (PRI_MAPPING[priCode]) {
    const { FR, UK } = PRI_MAPPING[priCode];
    return `PRI${priCode} - ${FR} - ${UK}`;
  }
  return `PRI${priCode} - Unknown - Unknown`;
}

function formatCPHLabel(cphRef: string, name: string): string {
  return `CPH${cphRef} - ${name}`;
}

export function createSearchItems(companies: any[]): SearchItem[] {
  const companyItemsMap = new Map<string, SearchItem>();
  
  companies.forEach((company) => {
    const ricosPrefix = getRicosPrefix(company);
    const companyName = company.CPYLongName || company.ORG_NAME || '';
    const displayLabel = formatCompanyLabel(company, ricosPrefix);
    const ricosId = ricosPrefix.startsWith('INT') 
      ? ricosPrefix.substring(3) 
      : ricosPrefix.substring(3);

    // Only add if we haven't seen this ID before
    if (!companyItemsMap.has(ricosPrefix)) {
      companyItemsMap.set(ricosPrefix, {
        id: ricosPrefix,
        displayLabel,
        name: companyName,
        ricosId,
        type: 'company' as const,
      });
    }
  });

  const companyItems = Array.from(companyItemsMap.values());

  const uniquePRIs = getUniquePRIs(companies);
  const priItems: SearchItem[] = uniquePRIs.map((priCode) => ({
    id: `PRI${priCode}`,
    displayLabel: formatPRILabel(priCode),
    priCode,
    type: 'pri' as const,
  }));

  const uniqueCPHs = getUniqueCPHs(companies);
  const cphItems: SearchItem[] = Array.from(uniqueCPHs.entries()).map(([cphRef, name]) => ({
    id: `CPH${cphRef}`,
    displayLabel: formatCPHLabel(cphRef, name),
    name,
    cphRef,
    type: 'cph' as const,
  }));

  return [...companyItems, ...priItems, ...cphItems];
}

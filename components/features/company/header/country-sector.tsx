import { Company } from '@/lib/types/company';

interface CountrySectorProps {
  company: Company;
}

const PRI_MAPPING: Record<string, string> = {
  '11': 'IF - BQUES, BQUES D\'INVESTISST',
  '12': 'IF-ASSURANCE',
  '13': 'IF-SUPRA-BANQUE CENT.-ATE',
  '14': 'IF-INSTIT FIN NON BANC BROKERS',
  '15': 'IF-FONDS / HEDGE FUNDS',
  '16': 'IF-INTRAGROUPE',
  '17': 'IF - RISQUES SOUVERAINS',
  '20': 'AMERIQUE',
  '21': 'ASIE',
  '22': 'EMEA',
  '23': 'CHIMIE - MINES - METAUX',
  '24': 'CORPORATE / PETROLE - GAZ',
  '25': 'PROJET PETROLE GAZ',
  '26': 'RBL',
  '27': 'NEGOCE',
  '28': 'TITRISATION',
  '29': 'AUTO',
  '30': 'CORPORATE / ELECTRICITE',
  '31': 'PROJET INFRASTRUCTURE',
  '32': 'PROJET MINES METAUX',
  '33': 'PROJET ELECTRICITE',
  '40': 'TITRISATION',
  '41': 'MARITIME',
  '42': 'AERO - RAIL',
  '43': 'IMMOBILIER',
  '44': 'PROJET / PETROLE - GAZ',
  '45': 'SFI / Immobilier',
  '46': 'NEGOCE',
  '47': 'TMT',
  '48': 'LBO',
  '60': 'France / LFC Secteurs Div',
  '61': 'France / DRF Coll Pub',
  '62': 'France / DRF Corporates',
  '63': 'FR / AGRO - ETI DIVERSIFIEES',
  '64': 'FR / DISTR - BIENS CONS - BtoC',
  '65': 'FR / BTP UTILITIES B EQPT BtoB',
  '66': 'FR / FAM OFFICE - LUXE - SANTE',
  '70': 'RPC/AS (obsolète)',
  '71': 'RPC/AS - DAS GESTION DELEGUEE',
  '72': 'RPC/AS - DAS WORK OUT',
  '73': 'RPC/AS - AUTRES',
  '90': 'A définir',
  'AI': 'PAI SCOPE CLIENTS',
  'PB': 'BANQUE PRIVEE'
};

export function CountrySector({ company }: CountrySectorProps) {
  const country = company.NationalityCountry || 'FR';
  const priCode = company.IndividualRisksPole_Code || 'N/A';
  const priDescription = PRI_MAPPING[String(priCode)] || priCode;

  return (
    <div className="space-y-2">
      <div className="font-bold text-primary text-lg mb-2">Pays & Secteur</div>
      <div className="text-sm space-y-1">
        <div>Pays: <span className="font-semibold text-primary">{country}</span></div>
        <div>Secteur: <span className="font-semibold text-primary">{priDescription}</span></div>
      </div>
    </div>
  );
}

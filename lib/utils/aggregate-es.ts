import { ESData } from '@/lib/types/company';

const toNum = (s?: string) => {
  if (!s) return NaN;
  const v = parseFloat(s);
  return Number.isFinite(v) ? v : NaN;
};

export function aggregateESData(input: ESData[] | ESData[][]): ESData[] {
  const flat = Array.isArray(input) && Array.isArray(input[0]) ? (input as ESData[][]).flat() : (input as ESData[]);
  const map = new Map<string, ESData[]>();
  for (const e of flat) map.set(e.VariableName || '__', (map.get(e.VariableName || '__') || []).concat(e));
  const result: ESData[] = [];
  for (const [name, items] of map.entries()) {
    const pred = items.find(i => i.PredictionID)?.PredictionID || 'AGG';
    const type = items.find(i => i.VariableType && i.VariableType.length)?.VariableType || '';
    const vs = items.map(i => i.ValueString).filter(Boolean).sort((a,b)=>a.localeCompare(b))[0] || '';
    const vf = items.map(i => toNum(i.ValueFloat)).filter(n => !isNaN(n));
    const shap = items.map(i => i.ShapContribution).filter(n => typeof n === 'number' && !isNaN(n));
    const dates = items.map(i => i.ValueDate).filter(Boolean).map(d=>new Date(d).getTime()).filter(n=>!isNaN(n));
    const avg = vf.length ? vf.reduce((s,n)=>s+n,0)/vf.length : 0;
    const shapAvg = shap.length ? shap.reduce((s,n)=>s+n,0)/shap.length : 0;
    const dateMedian = dates.length ? dates.sort((a,b)=>a-b)[Math.floor(dates.length/2)] : null;
    result.push({
      PredictionID: pred,
      VariableName: name,
      VariableType: type,
      ValueString: vs,
      ValueDate: dateMedian ? new Date(dateMedian).toISOString() : '',
      ValueFloat: String(avg),
      ShapContribution: shapAvg,
      RicosId: 'AGGREGATE',
    });
  }
  return result.sort((a,b)=>Math.abs(b.ShapContribution)-Math.abs(a.ShapContribution));
}

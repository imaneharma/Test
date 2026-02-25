import { pool } from "../config/db.ts";
import { readJson } from "../utils/readJson.ts";
import type {
  UserPtfInput,
  EdEsCpyRecord,
  AuditTrailRecord,
  ESDetailsRecord,
  NewsRecord,
  PRIInfoRecord,
} from "../types.ts";


export async function getEDUserPtf() {
  const [rows] = await pool.query("SELECT * FROM UserPtf");
  return rows;
}

export async function insertEDUserPtf(input: UserPtfInput) {
  await pool.query(
    "INSERT INTO UserPtf (UserId, RicosId, `Rank`) VALUES (?, ?, ?)",
    ["user", input.RicosId, input.Rank]
  );
  return true;
}

export async function updateEDUserPtf(input: UserPtfInput) {
  const [result]: any = await pool.query(
    "UPDATE UserPtf SET `Rank` = ? WHERE RicosId = ?",
    [input.Rank, input.RicosId]
  );
  return result.affectedRows > 0;
}

export async function deleteEDUserPtf(input: Pick<UserPtfInput, "RicosId">) {
  const [result]: any = await pool.query(
    "DELETE FROM UserPtf WHERE RicosId = ?",
    [input.RicosId]
  );
  return result.affectedRows > 0;
}


function extractId(ricosId: string): string {
  if (ricosId.includes("::")) {
    return ricosId.split("::")[1];
  }
  return ricosId;
}

function filterByRicosId<T>(
  data: T[],
  ricosIds: string[],
  ...fields: (keyof T)[]
): T[] {
  const ids = ricosIds.map(extractId);
  return data.filter((item) =>
    fields.some((field) => ids.includes(String(item[field] ?? "")))
  );
}


export function getAllEdEsCpy(): EdEsCpyRecord[] {
  return readJson<EdEsCpyRecord[]>("GetAllEdEsCpy.json");
}


export function getEDAuditTrails(ricosIds?: string[]): AuditTrailRecord[] {
  const data = readJson<AuditTrailRecord[]>("GetEDAuditTrails.json");
  if (!ricosIds || ricosIds.length === 0) return data;

  const filtered = filterByRicosId(
    data,
    ricosIds,
    "CPY_CA_CIB_ID",
    "CPH_ECU_ID",
    "CPY_RUN_entity"
  );
  return filtered.length > 0 ? filtered : data;
}


export function getLatestESDetails(ricosIds?: string[]): ESDetailsRecord[] {
  const data = readJson<ESDetailsRecord[]>("GetLatestESDetails.json");
  if (!ricosIds || ricosIds.length === 0) return data;
  return filterByRicosId(data, ricosIds, "RicosId");
}

export function getLatestESProbability(ricosIds?: string[]) {
  const details = getLatestESDetails(ricosIds);
  const map = new Map<string, { RicosId: string; probability: number; predictionId: string }>();
  for (const row of details) {
    const key = `${row.RicosId}::${row.PredictionID}`;
    if (!map.has(key)) {
      map.set(key, { RicosId: String(row.RicosId), probability: 0, predictionId: row.PredictionID });
    }
    map.get(key)!.probability += row.ShapContribution ?? 0;
  }
  return Array.from(map.values());
}

export function getLatestCPYEDNews(ricosIds?: string[]): NewsRecord[] {
  const data = readJson<NewsRecord[]>("GetLatestCPYEDNews.json");
  if (!ricosIds || ricosIds.length === 0) return data;
  return filterByRicosId(data, ricosIds, "RicosId");
}

export function getLatestCPYEDNewsRecaps(ricosIds?: string[]) {
  return readJson("GetLatestCPYEDNewsRecaps.json");
}


export function getLatestPRIInfo(ricosIds?: string[]): PRIInfoRecord[] {
  const data = readJson<PRIInfoRecord[]>("GetLatestPRIInfo.json");
  if (!ricosIds || ricosIds.length === 0) return data;
  return filterByRicosId(data, ricosIds, "IndividualRisksPole_Code" as keyof PRIInfoRecord);
}


export function getLatestEDCpyInfo(ricosIds: string[]) {
  const companies = getAllEdEsCpy();
  const priInfoList = getLatestPRIInfo();

  return ricosIds.map((ricosId) => {
    const id = extractId(ricosId);
    const isPri = ricosId.startsWith("pri::");

    const cpy = isPri
      ? companies.find((c) => c.PRI === id)
      : companies.find((c) => c.CPY === id);

    const pri = priInfoList.find((p) => p.IndividualRisksPole_Code === (cpy?.PRI ?? id));

    return {
      CPY_Reference: cpy?.CPY ?? id,
      LongName: cpy?.CPYLongName ?? "Unknown",
      ShortName: cpy?.GPE_ShortName ?? "Unknown",
      Category: "N/A",
      LargeFinancialInstitution: null,
      UnregulatedFinancialInstitution: null,
      BusinessSector: null,
      NationalityCountry: "N/A",
      RiskCountry: "N/A",
      CPYInternalRatings_FinalInternalRating: pri?.CPYInternalRatings_FinalInternalRating ?? "N/A",
      CPYInternalRatings_Date: pri?.newest_rating ?? null,
      Revenues_AmountEur: pri?.revenues_sum ?? 0,
      asofdate: pri?.asofdate ?? null,
      External_Rating: null,
      External_Rating_Agency: null,
      IndividualRisksPole_Code: cpy?.PRI ?? null,
      Workspace: "COMMON",
    };
  });
}


export function getLatestEDIndicators(ricosIds: string[]) {
  const trails = getEDAuditTrails(ricosIds);

  return ricosIds.map((ricosId) => {
    const id = extractId(ricosId);
    const trail = [...trails]
      .sort((a, b) => b.AsOfDate.localeCompare(a.AsOfDate))
      .find((t) => String(t.CPY_CA_CIB_ID) === id);

    if (!trail) {
      return { RicosId: ricosId };
    }

    return {
      RicosId: ricosId,
      Market: { FloatValue: trail.Tocade_Market ?? null, StringValue: trail.Story_Market ?? null },
      AlternativeSignals: { FloatValue: trail.Tocade_AlternativeSignals ?? null, StringValue: trail.Story_AlternativeSignals ?? null },
      InternalIndicators: { FloatValue: trail.Tocade_InternalIndicators ?? null, StringValue: trail.Story_InternalIndicators ?? null },
      ExternalRating: { FloatValue: trail.Tocade_ExternalRating ?? null, StringValue: trail.Story_ExternalRating ?? null },
      EarlySignal: { FloatValue: trail.Tocade_EarlySignal ?? null, StringValue: trail.Story_EarlySignal ?? null },
      FinancialsRatios: { FloatValue: trail.Tocade_FinancialsRatios ?? null, StringValue: trail.Story_FinancialsRatios ?? null },
      DynamicNOF: { FloatValue: trail.Tocade_DynamicNOF ?? null, StringValue: trail.Story_DynamicNOF ?? null },
      Utilizations: { FloatValue: trail.Tocade_Utilizations ?? null, StringValue: trail.Story_Utilizations ?? null },
      SectorIndicators: { FloatValue: trail.Tocade_SectorIndicators ?? null, StringValue: trail.Story_SectorIndicators ?? null },
      Total: { FloatValue: trail.MaxMacroCat ?? null, StringValue: null },
    };
  });
}

export function searchCounterPartyByRicos(ricosId: string) {
  const companies = getAllEdEsCpy();
  const id = extractId(ricosId);
  const match = companies.find((c) => c.CPY === id || c.PRI === id || c.ObjectId === id);
  if (match) {
    return [{ Reference: ricosId, Name: match.CPYLongName, ShortName: match.GPE_ShortName }];
  }
  return [];
}

export function searchCounterParty(query: { Name?: string; Reference?: string }) {
  const companies = getAllEdEsCpy();
  if (query.Reference) {
    const id = extractId(query.Reference);
    return companies
      .filter((c) => c.CPY === id || c.PRI === id)
      .map((c) => ({ Reference: c.CPY, Name: c.CPYLongName }));
  }
  if (query.Name) {
    const term = query.Name.toLowerCase();
    return companies
      .filter((c) => c.CPYLongName.toLowerCase().includes(term) || c.GPE_ShortName.toLowerCase().includes(term))
      .slice(0, 20)
      .map((c) => ({ Reference: c.CPY, Name: c.CPYLongName }));
  }
  return companies.slice(0, 20).map((c) => ({ Reference: c.CPY, Name: c.CPYLongName }));
}


export function getCurrentAsOfDate(): string {
  const trails = readJson<AuditTrailRecord[]>("GetEDAuditTrails.json");
  if (trails.length === 0) return new Date().toISOString();
  return trails
    .map((t) => t.AsOfDate)
    .sort()
    .reverse()[0];
}

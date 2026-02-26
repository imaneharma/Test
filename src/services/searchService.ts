import { pool } from "../config/db.ts";
import type { UserPtfInput } from "../types.ts";

// ── helpers ───────────────────────────────────────────────────────────────────

function extractId(ricosId: string): string {
  return ricosId.includes("::") ? ricosId.split("::")[1] : ricosId;
}

async function query<T = any>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

// ── Portfolio ─────────────────────────────────────────────────────────────────

export async function getEDUserPtf() {
  return query("SELECT * FROM UserPtf ORDER BY `Rank` ASC");
}

export async function insertEDUserPtf(input: UserPtfInput) {
  await pool.execute(
    "INSERT INTO UserPtf (UserId, RicosId, `Rank`) VALUES (?, ?, ?)",
    ["user", input.RicosId, input.Rank]
  );
  return true;
}

export async function updateEDUserPtf(input: UserPtfInput) {
  const [result]: any = await pool.execute(
    "UPDATE UserPtf SET `Rank` = ? WHERE RicosId = ?",
    [input.Rank, input.RicosId]
  );
  return result.affectedRows > 0;
}

export async function deleteEDUserPtf(input: Pick<UserPtfInput, "RicosId">) {
  const [result]: any = await pool.execute(
    "DELETE FROM UserPtf WHERE RicosId = ?",
    [input.RicosId]
  );
  return result.affectedRows > 0;
}

// ── Companies ─────────────────────────────────────────────────────────────────

export async function getAllEdEsCpy() {
  return query("SELECT * FROM Company");
}

export async function getLatestEDCpyInfo(ricosIds: string[]) {
  const companies = await getAllEdEsCpy();
  const priList = await getLatestPRIInfo();

  return ricosIds.map((ricosId) => {
    const id = extractId(ricosId);
    const isPri = ricosId.startsWith("pri::");
    const cpy: any = isPri
      ? companies.find((c: any) => c.PRI === id)
      : companies.find((c: any) => c.CPY === id);
    const pri: any = priList.find((p: any) => p.IndividualRisksPole_Code === (cpy?.PRI ?? id));

    return {
      CPY_Reference: cpy?.CPY ?? id,
      LongName: cpy?.CPYLongName ?? "Unknown",
      ShortName: cpy?.GPE_ShortName ?? "Unknown",
      Category: "N/A",
      NationalityCountry: "N/A",
      RiskCountry: "N/A",
      CPYInternalRatings_FinalInternalRating: pri?.CPYInternalRatings_FinalInternalRating ?? "N/A",
      CPYInternalRatings_Date: pri?.newest_rating ?? null,
      Revenues_AmountEur: pri?.revenues_sum ?? 0,
      asofdate: pri?.asofdate ?? null,
      IndividualRisksPole_Code: cpy?.PRI ?? null,
      Workspace: "COMMON",
    };
  });
}

// ── PRI Info ──────────────────────────────────────────────────────────────────

export async function getLatestPRIInfo(ricosIds?: string[]) {
  if (!ricosIds || ricosIds.length === 0) {
    return query("SELECT * FROM PRIInfo");
  }
  const ids = ricosIds.map(extractId);
  const placeholders = ids.map(() => "?").join(", ");
  return query(
    `SELECT * FROM PRIInfo WHERE IndividualRisksPole_Code IN (${placeholders})`,
    ids
  );
}

// ── Audit Trails ──────────────────────────────────────────────────────────────

export async function getEDAuditTrails(ricosIds?: string[]) {
  if (!ricosIds || ricosIds.length === 0) {
    return query("SELECT * FROM EDAuditTrail ORDER BY AsOfDate DESC");
  }
  const ids = ricosIds.map(extractId);
  const placeholders = ids.map(() => "?").join(", ");
  const rows = await query(
    `SELECT * FROM EDAuditTrail
     WHERE CPY_CA_CIB_ID IN (${placeholders})
        OR CPH_ECU_ID     IN (${placeholders})
        OR CPY_RUN_entity IN (${placeholders})
     ORDER BY AsOfDate DESC`,
    [...ids, ...ids, ...ids]
  );
  return rows.length > 0 ? rows : query("SELECT * FROM EDAuditTrail ORDER BY AsOfDate DESC");
}

// ── Early Signal ──────────────────────────────────────────────────────────────

export async function getLatestESDetails(ricosIds?: string[]) {
  if (!ricosIds || ricosIds.length === 0) {
    return query("SELECT * FROM ESDetail");
  }
  const ids = ricosIds.map(extractId);
  const placeholders = ids.map(() => "?").join(", ");
  return query(`SELECT * FROM ESDetail WHERE RicosId IN (${placeholders})`, ids);
}

export async function getLatestESProbability(ricosIds?: string[]) {
  const details: any[] = await getLatestESDetails(ricosIds);
  const map = new Map<string, { RicosId: string; probability: number; predictionId: string }>();
  for (const row of details) {
    const key = `${row.RicosId}::${row.PredictionID}`;
    if (!map.has(key)) {
      map.set(key, { RicosId: String(row.RicosId), probability: 0, predictionId: row.PredictionID });
    }
    map.get(key)!.probability += Number(row.ShapContribution ?? 0);
  }
  return Array.from(map.values());
}

// ── ED Indicators (from Audit Trails Tocade fields) ───────────────────────────

export async function getLatestEDIndicators(ricosIds: string[]) {
  const trails: any[] = await getEDAuditTrails(ricosIds);
  return ricosIds.map((ricosId) => {
    const id = extractId(ricosId);
    const trail = trails
      .sort((a, b) => String(b.AsOfDate).localeCompare(String(a.AsOfDate)))
      .find((t) => String(t.CPY_CA_CIB_ID) === id);

    if (!trail) return { RicosId: ricosId };

    return {
      RicosId: ricosId,
      Market:              { FloatValue: trail.Tocade_Market,              StringValue: trail.Story_Market },
      AlternativeSignals:  { FloatValue: trail.Tocade_AlternativeSignals,  StringValue: trail.Story_AlternativeSignals },
      InternalIndicators:  { FloatValue: trail.Tocade_InternalIndicators,  StringValue: trail.Story_InternalIndicators },
      ExternalRating:      { FloatValue: trail.Tocade_ExternalRating,      StringValue: trail.Story_ExternalRating },
      EarlySignal:         { FloatValue: trail.Tocade_EarlySignal,         StringValue: trail.Story_EarlySignal },
      FinancialsRatios:    { FloatValue: trail.Tocade_FinancialsRatios,    StringValue: trail.Story_FinancialsRatios },
      DynamicNOF:          { FloatValue: trail.Tocade_DynamicNOF,          StringValue: trail.Story_DynamicNOF },
      Utilizations:        { FloatValue: trail.Tocade_Utilizations,        StringValue: trail.Story_Utilizations },
      SectorIndicators:    { FloatValue: trail.Tocade_SectorIndicators,    StringValue: trail.Story_SectorIndicators },
      Total:               { FloatValue: trail.MaxMacroCat,                StringValue: null },
    };
  });
}

// ── News ──────────────────────────────────────────────────────────────────────

export async function getLatestCPYEDNews(ricosIds?: string[]) {
  if (!ricosIds || ricosIds.length === 0) {
    return query("SELECT * FROM CPYNews ORDER BY PublicationDate DESC");
  }
  const ids = ricosIds.map(extractId);
  const placeholders = ids.map(() => "?").join(", ");
  return query(
    `SELECT * FROM CPYNews WHERE RicosId IN (${placeholders}) ORDER BY PublicationDate DESC`,
    ids
  );
}

export async function getLatestCPYEDNewsRecaps(_ricosIds?: string[]) {
  return query("SELECT * FROM NewsRecap");
}

// ── Search ────────────────────────────────────────────────────────────────────

export async function searchCounterPartyByRicos(ricosId: string) {
  const id = extractId(ricosId);
  const rows = await query(
    "SELECT CPY, CPYLongName, GPE_ShortName FROM Company WHERE CPY = ? OR PRI = ? OR ObjectId = ? LIMIT 1",
    [id, id, id]
  );
  if (rows.length === 0) return [];
  const c: any = rows[0];
  return [{ Reference: ricosId, Name: c.CPYLongName, ShortName: c.GPE_ShortName }];
}

export async function searchCounterParty(q: { Name?: string; Reference?: string }) {
  if (q.Reference) {
    const id = extractId(q.Reference);
    return query(
      "SELECT CPY AS Reference, CPYLongName AS Name FROM Company WHERE CPY = ? OR PRI = ? LIMIT 20",
      [id, id]
    );
  }
  if (q.Name) {
    const term = `%${q.Name}%`;
    return query(
      "SELECT CPY AS Reference, CPYLongName AS Name FROM Company WHERE CPYLongName LIKE ? OR GPE_ShortName LIKE ? LIMIT 20",
      [term, term]
    );
  }
  return query("SELECT CPY AS Reference, CPYLongName AS Name FROM Company LIMIT 20");
}

// ── AsOfDate ──────────────────────────────────────────────────────────────────

export async function getCurrentAsOfDate(): Promise<string> {
  const rows = await query<any>("SELECT MAX(AsOfDate) AS maxDate FROM EDAuditTrail");
  return rows[0]?.maxDate ?? new Date().toISOString();
}

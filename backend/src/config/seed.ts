/**
 * seed.ts — Imports all JSON data files into MySQL.
 * Run once after init.sql: npx ts-node src/config/seed.ts
 * (or: pnpm ts-node src/config/seed.ts)
 */
import dotenv from "dotenv";
dotenv.config();

import { pool } from "./db.ts";
import { readJson } from "../utils/readJson.ts";

// ── helpers ────────────────────────────────────────────────────────────────

function safe(val: unknown): unknown {
  if (val === undefined || val === null || val === "") return null;
  if (typeof val === "string") {
    // convert "9999-06-30T00:00:00" style dates to null-safe value
    if (val === "9999-06-30T00:00:00") return "9999-06-30 00:00:00";
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(val))
      return val.replace("T", " ");
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    if (val.trim() === "") return null;
    // numeric string → keep as string (MySQL will cast)
    return val;
  }
  return val;
}

async function upsert(
  table: string,
  rows: Record<string, unknown>[],
  cols: string[]
) {
  if (rows.length === 0) return;
  const placeholders = cols.map(() => "?").join(", ");
  const colList = cols.map((c) => `\`${c}\``).join(", ");
  const updatePart = cols.map((c) => `\`${c}\` = VALUES(\`${c}\`)`).join(", ");
  const sql = `INSERT INTO \`${table}\` (${colList}) VALUES (${placeholders})
               ON DUPLICATE KEY UPDATE ${updatePart}`;

  for (const row of rows) {
    const values = cols.map((c) => safe(row[c]));
    await pool.execute(sql, values);
  }
  console.log(`  ✓ ${table}: ${rows.length} rows`);
}

// ── seeders ────────────────────────────────────────────────────────────────

async function seedCompanies() {
  const data = readJson<any[]>("GetAllEdEsCpy.json");
  await upsert("Company", data, [
    "ObjectId","CPY","CPYLongName","ORG_ID","ORG_NAME","PRI","CPH_Reference","GPE_ShortName",
  ]);
}

async function seedPRIInfo() {
  const data = readJson<any[]>("GetLatestPRIInfo.json");
  await upsert("PRIInfo", data, [
    "IndividualRisksPole_Code","CPYInternalRatings_FinalInternalRating",
    "oldest_rating","newest_rating","EW_rate_pct","USS_rate_pct","Default_rate_pct",
    "Article_8_rate_pct","Not_Flagged_rate_pct","revenues_sum","asofdate","CutOff","Workspace",
  ]);
}

async function seedAuditTrails() {
  const data = readJson<any[]>("GetEDAuditTrails.json");
  await upsert("EDAuditTrail", data, [
    "CodeVersion","AsOfDate","CPY_CA_CIB_ID","CPY_Long_Name","MaxMacroCat","Score","Story",
    "CPH_Long_Name","CPH_Group_ID","CPH_ECU_ID","CPH_ECU_Long_Name",
    "CPY_Category_Code_L3","CPY_Business_Line_Code",
    "CPY_Residence_Country_Code","CPY_Control_Country_Code","CPY_Risk_Country_Code",
    "CPY_Rating_NOR","CPY_Rating_NOR_Date","CPY_Rating_Methodology",
    "CPH_Rating_NOR","CPH_Rating_NOR_Date","CPH_Rating_Methodology",
    "CPY_RUN_entity","CPY_Business_Area_Code_L1","CPY_Business_Area_Code_L2","CPY_Business_Area_L2",
    "FEL_CEL","Under_Special_Supervision","Date_Entrance_USS","Date_Exit_USS",
    "Total_CPY_Authorization_Mio","Total_CPY_Commitment_Mio","Total_CPY_Utilisation_Mio",
    "Total_CPH_Authorization_Mio","Total_CPH_Commitment_Mio","Total_CPH_Utilisation_Mio",
    "Tocade_InternalIndicators","Story_InternalIndicators",
    "Tocade_Early_Warning","Date_Entrance_Early_Warning","Date_Exit_Early_Warning",
    "Tocade_News_Digimind","Tocade_Forbearance","Tocade_Utilizations","Story_Utilizations",
    "Tocade_ExternalRating","Story_ExternalRating",
    "Tocade_Market","Story_Market","Tocade_Equity","Story_Equity",
    "Tocade_CDS","Story_CDS","Tocade_FinancialsRatios","Story_FinancialsRatios",
    "Tocade_SectorIndicators","Story_SectorIndicators",
    "Tocade_EarlySignal","Story_EarlySignal","Tocade_DynamicNOF","Story_DynamicNOF",
    "Tocade_AlternativeSignals","Story_AlternativeSignals","Tocade_Fraude_1","Fraud_story",
    "ISIN","Spread5y",
    "Var_CDS_1d","Var_CDS_1w","Var_CDS_1m","Var_CDS_1q","Var_CDS_1y",
    "Var_Equity_1d","Var_Equity_1w","Var_Equity_1m","Var_Equity_1q","Var_Equity_1y",
    "Moodys_Rating","SnP_Rating","Fitch_Rating",
    "Beneish_Asset_Quality_Index","Beneish_Days_Sales_Receivables_Index",
    "Beneish_Sales_Growth_Index","Beneish_Depreciation_Index","Beneish_SGA_Expenses_Index",
    "Beneish_Total_Accruals_Total_Assets","Beneish_Leverage_Index","Beneish_Gross_Margin_Index",
    "IFRS_stress_sector","IFRS_stress_level",
    "Comment","ManualFollowupFlag","Comment_or_flag_date",
  ]);
}

async function seedESDetails() {
  const data = readJson<any[]>("GetLatestESDetails.json");
  await upsert("ESDetail", data, [
    "PredictionID","VariableName","VariableType","ValueString","ValueDate",
    "ValueFloat","ShapContribution","RicosId",
  ]);
}

async function seedNews() {
  const data = readJson<any[]>("GetLatestCPYEDNews.json");
  await upsert("CPYNews", data, [
    "Title","PublicationDate","Description","Extract","RicosId",
    "SearchType","MatchReason","Value","score",
  ]);
}

async function seedNewsRecaps() {
  const data = readJson<any[]>("GetLatestCPYEDNewsRecaps.json");
  await upsert("NewsRecap", data, ["recap_id", "recap"]);
}

// ── main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log("🌱 Seeding database...\n");
  try {
    await seedCompanies();
    await seedPRIInfo();
    await seedAuditTrails();
    await seedESDetails();
    await seedNews();
    await seedNewsRecaps();
    console.log("\n✅ Seed complete.");
  } catch (err) {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();

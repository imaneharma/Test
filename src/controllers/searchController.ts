import { Request, Response } from "express";
import * as service from "../services/searchService.ts";

// ── Input validation ──────────────────────────────────────────────────────────

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function extractRicosIds(body: unknown): string[] | undefined {
  if (!body) return undefined;
  if (Array.isArray(body)) {
    const ids = body
      .map((i: any) => i?.RicosId)
      .filter(isNonEmptyString) as string[];
    return ids.length > 0 ? ids : undefined;
  }
  if (typeof body === "object" && body !== null) {
    const b = body as any;
    if (isNonEmptyString(b.RicosId)) return [b.RicosId];
    if (Array.isArray(b.RicosIds)) {
      const ids = b.RicosIds.filter(isNonEmptyString);
      return ids.length > 0 ? ids : undefined;
    }
  }
  return undefined;
}

function handleError(res: Response, err: unknown) {
  console.error("[ERROR]", err);
  const message = err instanceof Error ? err.message : "Internal server error";
  res.status(500).json({ success: false, message });
}

function badRequest(res: Response, message: string) {
  return res.status(400).json({ success: false, message });
}

// ── Portfolio ─────────────────────────────────────────────────────────────────

export async function getEDUserPtf(req: Request, res: Response) {
  try {
    res.json(await service.getEDUserPtf());
  } catch (err) { handleError(res, err); }
}

export async function insertEDUserPtf(req: Request, res: Response) {
  try {
    const { RicosId, Rank } = req.body ?? {};
    if (!isNonEmptyString(RicosId)) return badRequest(res, "RicosId is required");
    if (typeof Rank !== "number" && !Number.isFinite(Number(Rank)))
      return badRequest(res, "Rank must be a number");

    await service.insertEDUserPtf({ RicosId, Rank: Number(Rank) });
    res.status(201).json({ success: true });
  } catch (err) { handleError(res, err); }
}

export async function updateEDUserPtf(req: Request, res: Response) {
  try {
    const { RicosId, Rank } = req.body ?? {};
    if (!isNonEmptyString(RicosId)) return badRequest(res, "RicosId is required");
    if (typeof Rank !== "number" && !Number.isFinite(Number(Rank)))
      return badRequest(res, "Rank must be a number");

    const updated = await service.updateEDUserPtf({ RicosId, Rank: Number(Rank) });
    if (!updated) return res.status(404).json({ success: false, message: "RicosId not found" });
    res.json({ success: true });
  } catch (err) { handleError(res, err); }
}

export async function deleteEDUserPtf(req: Request, res: Response) {
  try {
    const { RicosId } = req.body ?? {};
    if (!isNonEmptyString(RicosId)) return badRequest(res, "RicosId is required");

    const deleted = await service.deleteEDUserPtf({ RicosId });
    if (!deleted) return res.status(404).json({ success: false, message: "RicosId not found" });
    res.json({ success: true });
  } catch (err) { handleError(res, err); }
}

// ── Company data ──────────────────────────────────────────────────────────────

export async function getAllEdEsCpy(req: Request, res: Response) {
  try {
    res.json(await service.getAllEdEsCpy());
  } catch (err) { handleError(res, err); }
}

export async function getLatestEDCpyInfo(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    if (!ricosIds?.length) return badRequest(res, "At least one RicosId is required");
    res.json(await service.getLatestEDCpyInfo(ricosIds));
  } catch (err) { handleError(res, err); }
}

export async function getLatestPRIInfo(req: Request, res: Response) {
  try {
    res.json(await service.getLatestPRIInfo(extractRicosIds(req.body)));
  } catch (err) { handleError(res, err); }
}

// ── Risk / Indicators ─────────────────────────────────────────────────────────

export async function getLatestESProbability(req: Request, res: Response) {
  try {
    res.json(await service.getLatestESProbability(extractRicosIds(req.body)));
  } catch (err) { handleError(res, err); }
}

export async function getLatestESDetails(req: Request, res: Response) {
  try {
    res.json(await service.getLatestESDetails(extractRicosIds(req.body)));
  } catch (err) { handleError(res, err); }
}

export async function getLatestEDIndicators(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    if (!ricosIds?.length) return badRequest(res, "At least one RicosId is required");
    res.json(await service.getLatestEDIndicators(ricosIds));
  } catch (err) { handleError(res, err); }
}

export async function getEDAuditTrails(req: Request, res: Response) {
  try {
    res.json(await service.getEDAuditTrails(extractRicosIds(req.body)));
  } catch (err) { handleError(res, err); }
}

// ── News ──────────────────────────────────────────────────────────────────────

export async function getLatestCPYEDNews(req: Request, res: Response) {
  try {
    res.json(await service.getLatestCPYEDNews(extractRicosIds(req.body)));
  } catch (err) { handleError(res, err); }
}

export async function getLatestCPYEDNewsRecaps(req: Request, res: Response) {
  try {
    res.json(await service.getLatestCPYEDNewsRecaps(extractRicosIds(req.body)));
  } catch (err) { handleError(res, err); }
}

// ── Search ────────────────────────────────────────────────────────────────────

export async function searchCounterPartyByRicos(req: Request, res: Response) {
  try {
    const { RicosId } = req.body ?? {};
    if (!isNonEmptyString(RicosId)) return badRequest(res, "RicosId is required");
    res.json(await service.searchCounterPartyByRicos(RicosId));
  } catch (err) { handleError(res, err); }
}

export async function searchCounterParty(req: Request, res: Response) {
  try {
    const body = req.body ?? {};
    if (body.Name !== undefined && !isNonEmptyString(body.Name))
      return badRequest(res, "Name must be a non-empty string");
    res.json(await service.searchCounterParty(body));
  } catch (err) { handleError(res, err); }
}

// ── AsOfDate ──────────────────────────────────────────────────────────────────

export async function getCurrentAsOfDate(req: Request, res: Response) {
  try {
    res.json(await service.getCurrentAsOfDate());
  } catch (err) { handleError(res, err); }
}

import { Request, Response } from "express";
import * as service from "../services/searchService.ts";

// ── helpers ───────────────────────────────────────────────────────────────────

function extractRicosIds(body: unknown): string[] | undefined {
  if (!body) return undefined;
  if (Array.isArray(body)) {
    const ids = body.map((i: any) => i?.RicosId).filter(Boolean) as string[];
    return ids.length > 0 ? ids : undefined;
  }
  if (typeof body === "object") {
    const b = body as any;
    if (b.RicosId) return [b.RicosId];
    if (Array.isArray(b.RicosIds)) return b.RicosIds;
  }
  return undefined;
}

function handleError(res: Response, err: unknown) {
  console.error(err);
  const message = err instanceof Error ? err.message : "Internal server error";
  res.status(500).json({ success: false, message });
}

// ── Portfolio ─────────────────────────────────────────────────────────────────

export async function getEDUserPtf(req: Request, res: Response) {
  try { res.json(await service.getEDUserPtf()); }
  catch (err) { handleError(res, err); }
}

export async function insertEDUserPtf(req: Request, res: Response) {
  try {
    await service.insertEDUserPtf(req.body);
    res.status(201).json({ success: true });
  } catch (err) { handleError(res, err); }
}

export async function updateEDUserPtf(req: Request, res: Response) {
  try {
    const updated = await service.updateEDUserPtf(req.body);
    if (!updated) return res.status(404).json({ success: false, message: "RicosId not found" });
    res.json({ success: true });
  } catch (err) { handleError(res, err); }
}

export async function deleteEDUserPtf(req: Request, res: Response) {
  try {
    const deleted = await service.deleteEDUserPtf(req.body);
    if (!deleted) return res.status(404).json({ success: false, message: "RicosId not found" });
    res.json({ success: true });
  } catch (err) { handleError(res, err); }
}

// ── Company data ──────────────────────────────────────────────────────────────

export async function getAllEdEsCpy(req: Request, res: Response) {
  try { res.json(await service.getAllEdEsCpy()); }
  catch (err) { handleError(res, err); }
}

export async function getLatestEDCpyInfo(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    if (!ricosIds?.length) return res.status(400).json({ success: false, message: "RicosId(s) required" });
    res.json(await service.getLatestEDCpyInfo(ricosIds));
  } catch (err) { handleError(res, err); }
}

export async function getLatestPRIInfo(req: Request, res: Response) {
  try { res.json(await service.getLatestPRIInfo(extractRicosIds(req.body))); }
  catch (err) { handleError(res, err); }
}

// ── Risk / Indicators ─────────────────────────────────────────────────────────

export async function getLatestESProbability(req: Request, res: Response) {
  try { res.json(await service.getLatestESProbability(extractRicosIds(req.body))); }
  catch (err) { handleError(res, err); }
}

export async function getLatestESDetails(req: Request, res: Response) {
  try { res.json(await service.getLatestESDetails(extractRicosIds(req.body))); }
  catch (err) { handleError(res, err); }
}

export async function getLatestEDIndicators(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    if (!ricosIds?.length) return res.status(400).json({ success: false, message: "RicosId(s) required" });
    res.json(await service.getLatestEDIndicators(ricosIds));
  } catch (err) { handleError(res, err); }
}

export async function getEDAuditTrails(req: Request, res: Response) {
  try { res.json(await service.getEDAuditTrails(extractRicosIds(req.body))); }
  catch (err) { handleError(res, err); }
}

// ── News ──────────────────────────────────────────────────────────────────────

export async function getLatestCPYEDNews(req: Request, res: Response) {
  try { res.json(await service.getLatestCPYEDNews(extractRicosIds(req.body))); }
  catch (err) { handleError(res, err); }
}

export async function getLatestCPYEDNewsRecaps(req: Request, res: Response) {
  try { res.json(await service.getLatestCPYEDNewsRecaps(extractRicosIds(req.body))); }
  catch (err) { handleError(res, err); }
}

// ── Search ────────────────────────────────────────────────────────────────────

export async function searchCounterPartyByRicos(req: Request, res: Response) {
  try {
    const b = req.body as any;
    if (!b?.RicosId) return res.status(400).json({ success: false, message: "RicosId required" });
    res.json(await service.searchCounterPartyByRicos(b.RicosId));
  } catch (err) { handleError(res, err); }
}

export async function searchCounterParty(req: Request, res: Response) {
  try { res.json(await service.searchCounterParty(req.body ?? {})); }
  catch (err) { handleError(res, err); }
}

// ── AsOfDate ──────────────────────────────────────────────────────────────────

export async function getCurrentAsOfDate(req: Request, res: Response) {
  try { res.json(await service.getCurrentAsOfDate()); }
  catch (err) { handleError(res, err); }
}

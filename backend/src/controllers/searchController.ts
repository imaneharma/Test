import { Request, Response } from "express";
import * as service from "../services/searchService.ts";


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


export async function getEDUserPtf(req: Request, res: Response) {
  try {
    const rows = await service.getEDUserPtf();
    res.json(rows);
  } catch (err) {
    handleError(res, err);
  }
}

export async function insertEDUserPtf(req: Request, res: Response) {
  try {
    await service.insertEDUserPtf(req.body);
    res.status(201).json({ success: true });
  } catch (err) {
    handleError(res, err);
  }
}

export async function updateEDUserPtf(req: Request, res: Response) {
  try {
    const updated = await service.updateEDUserPtf(req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: "RicosId not found" });
    }
    res.json({ success: true });
  } catch (err) {
    handleError(res, err);
  }
}

export async function deleteEDUserPtf(req: Request, res: Response) {
  try {
    const deleted = await service.deleteEDUserPtf(req.body);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "RicosId not found" });
    }
    res.json({ success: true });
  } catch (err) {
    handleError(res, err);
  }
}

export function getAllEdEsCpy(req: Request, res: Response) {
  try {
    res.json(service.getAllEdEsCpy());
  } catch (err) {
    handleError(res, err);
  }
}

export function getLatestEDCpyInfo(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    if (!ricosIds || ricosIds.length === 0) {
      return res.status(400).json({ success: false, message: "RicosId(s) required" });
    }
    res.json(service.getLatestEDCpyInfo(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}

export function getLatestPRIInfo(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    res.json(service.getLatestPRIInfo(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}


export function getLatestESProbability(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    res.json(service.getLatestESProbability(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}

export function getLatestESDetails(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    res.json(service.getLatestESDetails(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}

export function getLatestEDIndicators(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    if (!ricosIds || ricosIds.length === 0) {
      return res.status(400).json({ success: false, message: "RicosId(s) required" });
    }
    res.json(service.getLatestEDIndicators(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}

export function getEDAuditTrails(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    res.json(service.getEDAuditTrails(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}


export function getLatestCPYEDNews(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    res.json(service.getLatestCPYEDNews(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}

export function getLatestCPYEDNewsRecaps(req: Request, res: Response) {
  try {
    const ricosIds = extractRicosIds(req.body);
    res.json(service.getLatestCPYEDNewsRecaps(ricosIds));
  } catch (err) {
    handleError(res, err);
  }
}

export function searchCounterPartyByRicos(req: Request, res: Response) {
  try {
    const body = req.body as any;
    if (!body?.RicosId) {
      return res.status(400).json({ success: false, message: "RicosId required" });
    }
    res.json(service.searchCounterPartyByRicos(body.RicosId));
  } catch (err) {
    handleError(res, err);
  }
}

export function searchCounterParty(req: Request, res: Response) {
  try {
    res.json(service.searchCounterParty(req.body ?? {}));
  } catch (err) {
    handleError(res, err);
  }
}

export function getCurrentAsOfDate(req: Request, res: Response) {
  try {
    res.json(service.getCurrentAsOfDate());
  } catch (err) {
    handleError(res, err);
  }
}

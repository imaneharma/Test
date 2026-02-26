import { Request, Response } from "express";

// Re-export typed handler signature for convenience
export type Handler = (req: Request, res: Response) => void | Promise<void>;

// ---- Input DTOs ----

export interface RicosInput {
  RicosId: string;
}

export interface UserPtfInput {
  RicosId: string;
  Rank: number;
}

export interface SearchByNameInput {
  Name?: string;
  Reference?: string;
}

// ---- Data shapes (subset of fields) ----

export interface EdEsCpyRecord {
  ObjectId: string;
  CPY: string;
  CPYLongName: string;
  ORG_ID: string;
  ORG_NAME: string;
  PRI: string;
  CPH_Reference: string;
  GPE_ShortName: string;
}

export interface AuditTrailRecord {
  CodeVersion: string;
  AsOfDate: string;
  CPY_CA_CIB_ID: string;
  CPY_Long_Name: string;
  MaxMacroCat: number;
  Score: string;
  Story: string;
  CPH_ECU_ID: string;
  CPY_RUN_entity: string;
  [key: string]: unknown;
}

export interface ESDetailsRecord {
  PredictionID: string;
  VariableName: string;
  VariableType: string;
  ValueString: string | null;
  ValueDate: string | null;
  ValueFloat: number | null;
  ShapContribution: number;
  RicosId: string;
}

export interface NewsRecord {
  Title: string;
  PublicationDate: string;
  Description: string;
  Extract: string;
  RicosId: string;
  SearchType: string;
  [key: string]: unknown;
}

export interface PRIInfoRecord {
  IndividualRisksPole_Code: string;
  CPYInternalRatings_FinalInternalRating: string;
  [key: string]: unknown;
}

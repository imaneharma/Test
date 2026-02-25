export interface PRIInfo {
  IndividualRisksPole_Code: string;
  IndividualRisksPole_Name: string;
  Description?: string;
  company_count?: number;
}

export interface PRICompany {
  ObjectId: string;
  LongName: string;
  ShortName?: string;
}

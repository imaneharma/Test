function buildConfig(baseUrl: string, debug = false) {
  return {
    baseUrl,
    debug,
    endpoints: {
      getAllCompanies: `${baseUrl}/Search/GetAllEdEsCpy`,
      getCompanyInfo: `${baseUrl}/Search/GetLatestEDCpyInfo`,
      getESData: `${baseUrl}/Search/GetLatestESDetails`,
      getEDData: `${baseUrl}/Search/GetLatestEDIndicators`,
      getAuditTrails: `${baseUrl}/Search/GetEDAuditTrails`,
      getNews: `${baseUrl}/Search/GetLatestCPYEDNews`,
      getNewsRecaps: `${baseUrl}/Search/GetLatestCPYEDNewsRecaps`,
      getAllPRI: `${baseUrl}/Search/GetLatestPRIInfo`,
      InsertED_User_Ptf: `${baseUrl}/Search/InsertED_User_Ptf`,
      UpdateED_User_Ptf: `${baseUrl}/Search/UpdateED_User_Ptf`,
      DeleteED_User_Ptf: `${baseUrl}/Search/DeleteED_User_Ptf`,
      GetED_User_Ptf: `${baseUrl}/Search/GetED_User_Ptf`,
    },
  };
}

// Get environment from custom env var
const environment = process.env.NEXT_PUBLIC_ENVIRONMENT || 'local';

// Determine base URL based on environment
const getBaseUrl = () : string => {
  switch (environment) {
    case 'production':
      return process.env.NEXT_PUBLIC_API_URL || '';
    case 'integration':
      return process.env.NEXT_PUBLIC_API_URL || '';
    case 'development':
      return process.env.NEXT_PUBLIC_API_URL || '';
    case 'local':
      return process.env.NEXT_PUBLIC_API_URL || '';
    default:
      return process.env.NEXT_PUBLIC_API_URL || '';
  }
};

const config = buildConfig(
  getBaseUrl(),
  environment !== 'production'
);

export default config;
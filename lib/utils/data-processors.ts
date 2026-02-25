import { Company, ESData } from '@/lib/types/company';

export const enrichCompanyWithESData = (company: Company, esData: ESData[]): Company => {
  if (company.External_Rating !== null && company.External_Rating !== undefined) {
    return company;
  }

  const snpRow = esData.find((row) => row.VariableName === 'SnP');
  const dateRatingRow = esData.find((row) => row.VariableName === 'DATE_RATING');

  const enriched = { ...company };

  if (snpRow) {
    enriched.External_Rating = snpRow.ValueString;
  }

  if (dateRatingRow && dateRatingRow.ValueDate) {
    enriched.External_Rating_Date = dateRatingRow.ValueDate.split(' ')[0];
  }

  return enriched;
};

export const padRicosId = (id: string): string => {
  return id.padStart(10, '0');
};

export const formatDate = (dateString: string | undefined): string => {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  } catch {
    return dateString;
  }
};

export const formatRating = (rating: string | undefined): string => {
  return rating || 'N/A';
};

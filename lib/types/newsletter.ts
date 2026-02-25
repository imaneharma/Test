export interface NewsletterItem {
  id: string;
  companyName: string;
  ricosId: string;
  date: string;
  content: string;
  summary?: string;
  source?: string;
}

export interface MasterNewsletter {
  id: string;
  title: string;
  date: string;
  items: NewsletterItem[];
}

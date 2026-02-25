import { NewsItem, NewsRecap } from '@/lib/types/company';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NewsList } from '@/components/features/company/news/news-list';
import { NewsRecapDisplay } from '@/components/features/company/news/news-recap';
import { cn } from '@/lib/utils';

interface AggregateNewsPanelProps {
  news: NewsItem[];
  recaps: NewsRecap[];
  emptyMessage?: string;
  className?: string;
}

export function AggregateNewsPanel({
  news,
  recaps,
  emptyMessage = 'No aggregated news available',
  className,
}: AggregateNewsPanelProps) {
  const hasNews = Array.isArray(news) && news.length > 0;
  const hasRecaps = Array.isArray(recaps) && recaps.length > 0;

  if (!hasNews && !hasRecaps) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  const defaultValue = hasNews ? 'news' : 'recap';

  return (
    <div className={cn('flex h-full flex-col gap-4 overflow-hidden', className)}>
      <Tabs defaultValue={defaultValue} className="flex flex-1 flex-col overflow-hidden min-h-0">
        <TabsList className="flex-shrink-0">
          {hasNews && <TabsTrigger value="news">News ({news.length})</TabsTrigger>}
          {hasRecaps && (
            <TabsTrigger value="recap">
              {recaps.length > 1 ? `Recaps (${recaps.length})` : 'Recap'}
            </TabsTrigger>
          )}
        </TabsList>
        {hasNews && (
          <TabsContent value="news" className="mt-1 flex-1 overflow-hidden">
            <div className="h-full overflow-auto">
              <NewsList news={news} />
            </div>
          </TabsContent>
        )}
        {hasRecaps && (
          <TabsContent value="recap" className="flex-1 overflow-hidden mt-2">
            <NewsRecapDisplay recaps={recaps} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

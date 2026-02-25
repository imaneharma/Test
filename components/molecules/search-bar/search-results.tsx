import { SearchItem } from '@/lib/utils/search-formatter';
import { Badge } from '@/components/ui/badge';

interface SearchResultsProps {
  results: SearchItem[];
  onSelect: (item: SearchItem) => void;
}

export function SearchResults({ results, onSelect }: SearchResultsProps) {
  if (results.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-muted-foreground">
        No results found
      </div>
    );
  }

  return (
    <div className="max-h-80 overflow-y-auto">
      {results.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item)}
          className="w-full px-4 py-3 text-left hover:bg-accent transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{item.displayLabel}</p>
            </div>
            <Badge variant={item.type === 'pri' ? 'default' : 'secondary'}>
              {item.type === 'pri' ? 'PRI' : 'Company'}
            </Badge>
          </div>
        </button>
      ))}
    </div>
  );
}

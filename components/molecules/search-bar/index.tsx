'use client';

import { useState, useMemo } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { SearchInput } from './search-input';
import { SearchItem } from '@/lib/utils/search-formatter';
import { Badge } from '@/components/ui/badge';

interface SearchBarProps {
  items: SearchItem[];
  onSelect: (item: SearchItem) => void;
}

export function SearchBar({ items, onSelect }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

const filteredResults = useMemo(() => {
  if (!query) return items.slice(0, 100);
  
  const trimmedQuery = query.trim().toLowerCase();
  if (!trimmedQuery) return items.slice(0, 100);
  
  const queryParts = trimmedQuery.split(/\s+/);
  const startsWithPRI = trimmedQuery.startsWith('pri');
  const startsWithCPY = trimmedQuery.startsWith('cpy');
  
  const filtered = items.filter((item) => {
    const itemText = item.displayLabel.toLowerCase();
    return queryParts.every(part => itemText.includes(part));
  });
  
  const sorted = filtered.sort((a, b) => {
    const aLabel = a.displayLabel.toLowerCase();
    const bLabel = b.displayLabel.toLowerCase();
    const aStartsCPH = aLabel.startsWith('cph');
    const bStartsCPH = bLabel.startsWith('cph');
    const aStartsPRI = aLabel.startsWith('pri');
    const bStartsPRI = bLabel.startsWith('pri');
    
    if (startsWithPRI) {
      // Query starts with PRI: prioritize items starting with PRI
      if (aStartsPRI && !bStartsPRI) return -1;
      if (!aStartsPRI && bStartsPRI) return 1;
    } else if (startsWithCPY) {
      // Query starts with CPY: use normal logic (no CPH priority)
      return 0;
    } else {
      // Default: prioritize items starting with CPH
      if (aStartsCPH && !bStartsCPH) return -1;
      if (!aStartsCPH && bStartsCPH) return 1;
    }
    
    return 0;
  });
  
  return sorted.slice(0, 100);
}, [items, query]);
  

  const handleSelect = (item: SearchItem) => {
    onSelect(item);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <SearchInput
        value={query}
        onChange={(value) => {
          setQuery(value);
          setIsOpen(value.length > 0);
        }}
        placeholder="Search companies, PRI, or CPH..."
      />
      {isOpen && query && (
        <div className="absolute top-full mt-1 w-full z-50 border rounded-md bg-popover shadow-md max-h-[400px] overflow-y-auto">
          {filteredResults.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No results found.
            </div>
          ) : (
            <div>
              {filteredResults.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className="w-full px-4 py-3 text-left hover:bg-accent transition-colors flex items-center justify-between gap-2"
                >
                  <span className="flex-1 truncate">{item.displayLabel}</span>
                  <Badge variant={item.type === 'company' ? 'secondary' : 'default'}>
                    {item.type === 'pri' ? 'PRI' : item.type === 'cph' ? 'CPH' : 'Company'}
                  </Badge>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

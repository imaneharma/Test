'use client';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useThemePalette } from '@/components/providers/theme-provider';

export function ThemePaletteSelect() {
  const { palette, setPalette, palettes } = useThemePalette();

  return (
    <Select value={palette} onValueChange={setPalette}>
      <SelectTrigger size="sm" aria-label="Select color palette" className="min-w-[9rem]">
        <SelectValue placeholder="Palette" />
      </SelectTrigger>
      <SelectContent align="end">
        {palettes.map(option => (
          <SelectItem key={option.id} value={option.id}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

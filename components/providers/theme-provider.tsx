'use client';

import * as React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

const PALETTE_STORAGE_KEY = 'ed-ui-palette';

const paletteOptions = [
  { id: 'default', label: 'Default' },
  { id: 'theme-violet', label: 'Violet' },
];

type PaletteContextValue = {
  palette: string;
  setPalette: (palette: string) => void;
  palettes: typeof paletteOptions;
};

const PaletteContext = React.createContext<PaletteContextValue | undefined>(undefined);

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  const [palette, setPalette] = React.useState<string>('default');

  React.useEffect(() => {
    const stored = typeof window !== 'undefined' ? window.localStorage.getItem(PALETTE_STORAGE_KEY) : null;
    const isValid = paletteOptions.some(option => option.id === stored);
    if (isValid && stored) {
      setPalette(stored);
    }
  }, []);

  React.useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    paletteOptions
      .filter(option => option.id !== 'default')
      .forEach(option => root.classList.remove(option.id));
    if (palette !== 'default') {
      root.classList.add(palette);
    }
    window.localStorage.setItem(PALETTE_STORAGE_KEY, palette);
  }, [palette]);

  const contextValue = React.useMemo<PaletteContextValue>(
    () => ({ palette, setPalette, palettes: paletteOptions }),
    [palette]
  );

  return (
    <PaletteContext.Provider value={contextValue}>
      <NextThemesProvider {...props}>{children}</NextThemesProvider>
    </PaletteContext.Provider>
  );
}

export function useThemePalette() {
  const context = React.useContext(PaletteContext);
  if (!context) {
    throw new Error('useThemePalette must be used within ThemeProvider');
  }
  return context;
}

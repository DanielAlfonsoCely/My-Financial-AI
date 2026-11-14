import { useSQLiteContext } from 'expo-sqlite';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { getSetting } from '../db/repo';
import { onDataChanged } from '../lib/events';
import { type Accent, type AccentName, accents, DEFAULT_ACCENT, isAccentName } from '../theme';

export const ACCENT_SETTING = 'accent';

interface AccentValue extends Accent {
  name: AccentName;
}

const AccentContext = createContext<AccentValue>({ name: DEFAULT_ACCENT, ...accents[DEFAULT_ACCENT] });

/**
 * Keeps the app color (lila or azul, setting `accent`) and repaints when it changes. Only the accent goes
 * through context; the neutrals stay as static `colors`, so StyleSheets don't have to change.
 */
export function AccentProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [name, setName] = useState<AccentName>(DEFAULT_ACCENT);

  useEffect(() => {
    let alive = true;
    const load = () =>
      getSetting(db, ACCENT_SETTING)
        .then((value) => {
          if (alive) setName(isAccentName(value) ? value : DEFAULT_ACCENT);
        })
        .catch(() => {});
    load();
    const off = onDataChanged(load);
    return () => {
      alive = false;
      off();
    };
  }, [db]);

  return <AccentContext.Provider value={{ name, ...accents[name] }}>{children}</AccentContext.Provider>;
}

/** The current app color. Outside the provider (the lock screen) it is the default lila. */
export function useAccent(): AccentValue {
  return useContext(AccentContext);
}

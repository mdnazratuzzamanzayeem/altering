import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type SeasonalEdition = 'christmas' | 'new-year' | 'none';

const STORAGE_ENABLED_KEY = 'alter-seasonal-enabled';
const STORAGE_PROMPT_DATE_KEY = 'alter-seasonal-prompt-date';

const readStorage = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode failures
  }
};

/**
 * Local calendar date stamp (YYYY-MM-DD) used for the once-a-day comfort check-in.
 */
export const getLocalDateKey = (date = new Date()): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Determines the scheduled edition based strictly on local calendar time:
 * - Dec 1 00:00 – Dec 30 23:59 => 'christmas'
 * - Dec 31 00:00 – Jan 1 23:59 => 'new-year'
 * - Jan 2 00:00 – Nov 30 23:59 => 'none'
 */
export const getScheduledEdition = (date = new Date()): SeasonalEdition => {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if (month === 12 && day >= 1 && day <= 30) return 'christmas';
  if ((month === 12 && day === 31) || (month === 1 && day === 1)) return 'new-year';
  return 'none';
};

/**
 * Computes milliseconds until the next local midnight boundary (+100ms buffer)
 * so an open browser tab transitions automatically at 23:59 -> 00:00.
 */
const msUntilNextMidnight = (now = new Date()): number => {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 120);
  return Math.max(1000, next.getTime() - now.getTime());
};

export const CHRISTMAS_WISHES: string[] = [
  'May your December evenings stay warm, unhurried, and full of good pages.',
  'Wishing you quiet light, steady company, and stories worth remembering.',
  'Merry Christmas to every curious reader spending a quiet minute here.',
  'May kindness travel farther than noise this winter season.',
  'A gentle season’s wish: clear minds, rested eyes, and hopeful mornings.',
  'From our reading desk to yours—peace, warmth, and honest curiosity.',
  'May the end of the year bring room to pause, reflect, and breathe.',
  'Here is to warm tea, winter dusk in Dhaka, and thoughtful conversations.',
];

export const NEW_YEAR_WISHES: string[] = [
  'Wishing you clarity, courage, and quiet momentum in the year ahead.',
  'May the new year bring honest answers to the questions that matter most.',
  'Happy New Year to every reader carrying curiosity into 2027.',
  'Here is to fresh notebooks, gentler mornings, and bolder ideas.',
  'May your days ahead be lighter in noise and richer in meaning.',
  'Thank you for reading closely this past year—onward with hope.',
  'Wishing you good health, calm focus, and work you feel proud of.',
  'A new calendar page: may it be filled with justice, learning, and warmth.',
];

export const CHRISTMAS_TREE_NOTES: Record<string, string> = {
  home: 'A quiet evergreen tucked in the margin—wishing you calm reading tonight.',
  journal: 'Broadsheet margin pine: good journalism survives every winter.',
  footer: 'You found the colophon pine! May your holidays be peaceful and unhurried.',
};

export const NEW_YEAR_STAR_NOTES: Record<string, string> = {
  home: 'A quiet brass star for the final hours of the year—may 2027 treat you gently.',
  journal: 'Edition star: thank you for reading our dispatches through the year.',
  footer: 'You found the New Year colophon star—wishing you bright, steady horizons.',
};

/**
 * Plays a soft, delicate synthesized brass bell / chime tone using Web Audio API.
 * Only called in direct response to a user click; fails silently if unsupported.
 */
export const playSoftChime = (edition: SeasonalEdition) => {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes =
      edition === 'new-year'
        ? [880, 1174.66, 1760] // Bright delicate champagne chime (A5, D6, A6)
        : [783.99, 1046.5]; // Warm gentle sleigh-bell harmonic (G5, C6)

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.032 / (idx + 1), now + idx * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 1.2);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Silent fallback when audio context is blocked or unavailable
  }
};

export interface SeasonalToastState {
  id: number;
  label: string;
  text: string;
  showNextWish?: boolean;
}

interface SeasonalContextValue {
  scheduledEdition: SeasonalEdition;
  activeEdition: SeasonalEdition;
  seasonalEnabled: boolean;
  setSeasonalEnabled: (enabled: boolean) => void;
  dailyPromptDue: boolean;
  dismissDailyPromptForToday: () => void;
  currentWish: string;
  cycleWish: () => string;
  toast: SeasonalToastState | null;
  showToast: (label: string, text: string, showNextWish?: boolean) => void;
  clearToast: () => void;
  flurryKey: number;
  triggerFlurry: () => void;
  bellRingKey: number;
  ringOrnament: (showWish?: boolean) => void;
}

const SeasonalContext = createContext<SeasonalContextValue | null>(null);

const pickRandomIndex = (length: number, exclude?: number): number => {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (exclude !== undefined && next === exclude) {
    next = (next + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return next;
};

export const SeasonalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [scheduledEdition, setScheduledEdition] = useState<SeasonalEdition>(() =>
    getScheduledEdition()
  );
  const [todayKey, setTodayKey] = useState<string>(() => getLocalDateKey());
  const [seasonalEnabled, setSeasonalEnabledState] = useState<boolean>(() => {
    const saved = readStorage(STORAGE_ENABLED_KEY);
    return saved === 'false' ? false : true;
  });
  const [promptDismissedDate, setPromptDismissedDate] = useState<string | null>(() =>
    readStorage(STORAGE_PROMPT_DATE_KEY)
  );
  const [wishIdx, setWishIdx] = useState<number>(() => Math.floor(Math.random() * 8));
  const [toast, setToast] = useState<SeasonalToastState | null>(null);
  const [flurryKey, setFlurryKey] = useState(0);
  const [bellRingKey, setBellRingKey] = useState(0);
  const toastTimerRef = useRef<number | null>(null);

  // Automatic local-midnight boundary updater (Dec 30 23:59 -> Dec 31 -> Jan 2)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setScheduledEdition(getScheduledEdition());
      setTodayKey(getLocalDateKey());
    }, msUntilNextMidnight());

    const onVisibility = () => {
      if (!document.hidden) {
        setScheduledEdition(getScheduledEdition());
        setTodayKey(getLocalDateKey());
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [todayKey, scheduledEdition]);

  const activeEdition: SeasonalEdition =
    scheduledEdition !== 'none' && seasonalEnabled ? scheduledEdition : 'none';

  // Keep <html data-season="..."> synchronized for CSS seasonal theme transition glints & subtle accents
  useEffect(() => {
    if (activeEdition === 'none') {
      document.documentElement.removeAttribute('data-season');
    } else {
      document.documentElement.setAttribute('data-season', activeEdition);
    }
  }, [activeEdition]);

  const setSeasonalEnabled = useCallback((enabled: boolean) => {
    setSeasonalEnabledState(enabled);
    writeStorage(STORAGE_ENABLED_KEY, enabled ? 'true' : 'false');
    if (!enabled) {
      setToast(null);
    }
  }, []);

  const dismissDailyPromptForToday = useCallback(() => {
    const key = getLocalDateKey();
    setPromptDismissedDate(key);
    writeStorage(STORAGE_PROMPT_DATE_KEY, key);
  }, []);

  const dailyPromptDue =
    activeEdition !== 'none' && promptDismissedDate !== todayKey;

  const wishList =
    activeEdition === 'new-year' ? NEW_YEAR_WISHES : CHRISTMAS_WISHES;
  const currentWish = wishList[wishIdx % wishList.length];

  const clearToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (label: string, text: string, showNextWish = false) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        label,
        text,
        showNextWish,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 6500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const cycleWish = useCallback(() => {
    const list = activeEdition === 'new-year' ? NEW_YEAR_WISHES : CHRISTMAS_WISHES;
    const nextIdx = pickRandomIndex(list.length, wishIdx);
    setWishIdx(nextIdx);
    return list[nextIdx];
  }, [activeEdition, wishIdx]);

  const triggerFlurry = useCallback(() => {
    if (activeEdition === 'none') return;
    setFlurryKey((k) => k + 1);
  }, [activeEdition]);

  const ringOrnament = useCallback(
    (showWish = true) => {
      if (activeEdition === 'none') return;
      setBellRingKey((k) => k + 1);
      playSoftChime(activeEdition);
      if (showWish) {
        const nextText = cycleWish();
        const label =
          activeEdition === 'new-year' ? 'New Year Wish' : 'Season’s Greeting';
        showToast(label, nextText, true);
      }
    },
    [activeEdition, cycleWish, showToast]
  );

  const value = useMemo<SeasonalContextValue>(
    () => ({
      scheduledEdition,
      activeEdition,
      seasonalEnabled,
      setSeasonalEnabled,
      dailyPromptDue,
      dismissDailyPromptForToday,
      currentWish,
      cycleWish,
      toast,
      showToast,
      clearToast,
      flurryKey,
      triggerFlurry,
      bellRingKey,
      ringOrnament,
    }),
    [
      scheduledEdition,
      activeEdition,
      seasonalEnabled,
      setSeasonalEnabled,
      dailyPromptDue,
      dismissDailyPromptForToday,
      currentWish,
      cycleWish,
      toast,
      showToast,
      clearToast,
      flurryKey,
      triggerFlurry,
      bellRingKey,
      ringOrnament,
    ]
  );

  return <SeasonalContext.Provider value={value}>{children}</SeasonalContext.Provider>;
};

export const useSeasonal = (): SeasonalContextValue => {
  const ctx = useContext(SeasonalContext);
  if (!ctx) {
    throw new Error('useSeasonal must be used inside SeasonalProvider');
  }
  return ctx;
};

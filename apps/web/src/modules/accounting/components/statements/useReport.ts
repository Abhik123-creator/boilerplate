import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

/** Loads a report again whenever `load` changes; a failed load keeps no stale figures. */
export function useReport<T>(load: () => Promise<T>) {
  const { t } = useTranslation();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  // Only the newest request may set the figures: a slow earlier one would show another filter's.
  const latest = useRef(0);
  const reload = useCallback(async () => {
    const mine = ++latest.current;
    try {
      setError("");
      const next = await load();
      if (mine === latest.current) setData(next);
    } catch (e) {
      if (mine !== latest.current) return;
      setData(null);
      setError(e instanceof Error ? e.message : t("accounting.loadFailed"));
    }
  }, [load, t]);
  useEffect(() => {
    const timer = setTimeout(() => void reload(), 0);
    return () => clearTimeout(timer);
  }, [reload]);
  return { data, error, reload };
}

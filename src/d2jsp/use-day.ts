import { useCallback, useEffect, useState } from "react";
import { D2_TEXT as T } from "../text/d2jsp-text";
import { today, type DayState } from "./api";

/** Stan dnia z serwera. */
export function useDay() {
  const [day, setDay] = useState<DayState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [needsTester, setNeedsTester] = useState(false);
  const reload = useCallback(() => {
    void today().then(async (first) => {
      // Wylogowane urządzenie: serwer skasował sesję, drugi raz pyta już jako gość.
      const r = first.j.relogin === true ? await today() : first;
      setNeedsTester(r.j.haslo === true);
      setLoadError(r.ok ? null : (r.j.error ?? T.offline));
      if (r.ok) setDay(r.j);
    });
  }, []);
  useEffect(reload, [reload]);
  return { day, setDay, loadError, needsTester, reload };
}

import { useEffect, useRef, useState } from "react";
import { D2_TEXT as T } from "../text/d2jsp-text";
import { callPage } from "./page";

/** Funkcja gry, którą woła strona po „X” (d2jsp/strona.js: pytajIZamknij); true, gdy gra sama pyta. */
const ASK = "tmCzyWyjsc";

/**
 * Pytanie, czy na pewno wyjść, gdy gracz naciśnie „X” okna w trakcie skoku (Mateusz 23.12), też na próbę. `active`
 * od wyjścia na belkę do lądowania; poza tym „X” zamyka okno od razu.
 */
export function useLeaveQuestion(active: boolean) {
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    if (!active) return undefined;
    Reflect.set(window, ASK, () => {
      setAsked(true);
      return true;
    });
    return () => {
      Reflect.deleteProperty(window, ASK);
      setAsked(false);
    };
  }, [active]);
  return { asking: active && asked, stay: () => setAsked(false) };
}

/**
 * Okienko pytania nad wstrzymanym skokiem (`count`: który to skok z ilu, null przy skoku na próbę); Esc i zaznaczony
 * przycisk to bezpieczna odpowiedź: skacz dalej.
 */
export function LeaveQuestion({ count, onStay }: { count: { n: number; limit: number } | null; onStay: () => void }) {
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => stayRef.current?.focus(), []);
  // Klawisze nie idą do gry pod oknem, jak w oknie po skoku (map-after.tsx).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape") onStay();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onStay]);
  return (
    <div className="mw-back">
      <div className="mw" role="alertdialog" aria-modal="true" aria-labelledby="lq-t" aria-describedby="lq-o">
        <h2 id="lq-t">{T.leaveTitle}</h2>
        <div className="mw-body mw-ask" id="lq-o">
          <p>{count ? T.leaveText(count.n, count.limit) : T.leaveTrial}</p>
        </div>
        <div className="mw-act">
          <button type="button" className="gl" ref={stayRef} onClick={onStay}>
            {T.leaveStay}
          </button>
          <button type="button" onClick={() => callPage("tmZamknij")}>
            {T.leaveGo}
            {count && <small>{T.leaveGoSmall}</small>}
          </button>
        </div>
      </div>
    </div>
  );
}

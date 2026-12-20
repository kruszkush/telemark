import { D2_TEXT as T } from "../text/d2jsp-text";
import type { DayRecords, DayState, HillInfo, HillRecord, JumpScore } from "./api";
import { Avatar } from "./week-table";

/**
 * Karta skoczni na ekranie dnia (Mateusz 14.11, makieta proto/uklad-dnia, wygląd wymyślony): nazwa, rekord dnia i
 * rekord skoczni z awatarem, pod kreską 2 najlepsze skoki gracza z kwadracikami zużytych skoków i „Razem”.
 * Przycisk pod nazwą, nie na dole (Mateusz 20.12, próba 8 z proto/przycisk-skacz: na małym ekranie trzeba było
 * przewijać): żółty na skoczni z kolejki, w innych kartach szary bez działania z „Czeka w kolejce”.
 */
interface Props {
  hill: HillInfo;
  g: number;
  day: DayState;
  records: DayRecords | null;
  /** Skocznia z kolejki 2-2-2 (tylko ona ma „Skacz”); null u gościa. */
  next: number | null;
  starting: boolean;
  onJump: (grupa: number) => void;
  onTrial: (hillId: string) => void;
}

/** Rekord z serwera, tylko gdy dotyczy tej skoczni (ekran otwarty przez północ dostałby rekordy nowych skoczni). */
export function recordFor(list: readonly (HillRecord | null)[] | undefined, g: number, hillId: string): HillRecord | null {
  const r = list?.[g] ?? null;
  return r !== null && r.hill === hillId ? r : null;
}

/**
 * Wiersz rekordu w równych kolumnach (Mateusz 14.11: „gryzie się”): opis, awatar, nick skracany kropkami w obu
 * wierszach jednakowo, metry i data zawsze w tym samym miejscu (rekord dnia ma pustą kolumnę daty).
 */
function Record({ label, rec, withDate }: { label: string; rec: HillRecord | null; withDate: boolean }) {
  return (
    <div className="d2-rec">
      <span className="d2-rec-label">{label}</span>
      {rec === null ? (
        <span className="d2-rec-none">{T.recordNone}</span>
      ) : (
        <>
          <Avatar row={rec} />
          <span className="d2-rec-nick">{rec.nick}</span>
          <b className="d2-rec-m">{T.metersUnit(rec.m)}</b>
          <small className="d2-rec-date">{withDate ? T.shortDate(rec.day) : ""}</small>
        </>
      )}
    </div>
  );
}

/** 10 kwadracików: zużyte skoki wypełnione. */
function Dots({ used, limit }: { used: number; limit: number }) {
  return (
    <span className="d2-dots" role="img" aria-label={T.used(used, limit)}>
      {Array.from({ length: limit }, (_, i) => (
        <i key={i} className={i < used ? "d2-dot-used" : undefined} />
      ))}
    </span>
  );
}

function Jump({ j }: { j: JumpScore }) {
  return (
    <div className="d2-jump">
      <span className="d2-jump-m">
        {T.metersUnit(j.m)}
        {j.fell === true && <span className="d2-fell">{` ${T.fell}`}</span>}
      </span>
      <span className="d2-jump-p">{T.pointsUnit(j.p)}</span>
    </div>
  );
}

export function HillCard({ hill, g, day, records, next, starting, onJump, onTrial }: Props) {
  const guest = day.gosc !== undefined;
  const used = day.uzyte?.[g] ?? 0;
  const best = day.najlepsze?.[g] ?? [];
  return (
    <section className={g === next ? "d2-hill d2-next" : "d2-hill"} aria-labelledby={`d2-hill-${g}`}>
      <h3 className="d2-hill-head" id={`d2-hill-${g}`}>
        <span className="d2-hill-cat">{T.groups[g] ?? ""}</span>
        <span className="d2-hill-name">
          {`${hill.name} `}
          <span className="d2-hill-k">{`K${hill.kPointM}`}</span>
        </span>
      </h3>
      {guest ? (
        <button
          type="button"
          className="d2-act d2-go"
          disabled={starting}
          onClick={() => onTrial(hill.id)}
          aria-label={T.trial}
        >
          <span className="d2-act-big">{T.jumpBig}</span>
          <span className="d2-act-small">{T.trialSmall}</span>
        </button>
      ) : g === next ? (
        <button
          type="button"
          className="d2-act d2-go"
          disabled={starting}
          onClick={() => onJump(g)}
          aria-label={T.jump(used + 1, day.limit)}
        >
          <span className="d2-act-big">{T.jumpBig}</span>
          <span className="d2-act-small">{T.jumpCount(used + 1, day.limit)}</span>
        </button>
      ) : (
        <p className="d2-act d2-wait">{used >= day.limit ? T.allUsed : T.waiting}</p>
      )}
      <div className="d2-recs">
        <Record label={T.recordDay} rec={recordFor(records?.dzis, g, hill.id)} withDate={false} />
        <Record label={T.recordHill} rec={recordFor(records?.skocznia, g, hill.id)} withDate />
      </div>
      {!guest && (
        <>
          <div className="d2-legend">
            {T.yourBest}
            <Dots used={used} limit={day.limit} />
          </div>
          {best.length === 0 ? <p className="note d2-empty">{T.noJumpYet}</p> : best.map((j) => <Jump key={j.gid} j={j} />)}
          <div className="d2-sum">
            <span>{T.hillSumLabel}</span>
            <b>{T.pointsUnit(day.sumy?.[g] ?? 0)}</b>
          </div>
        </>
      )}
    </section>
  );
}

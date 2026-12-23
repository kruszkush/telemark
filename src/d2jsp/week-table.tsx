import { useEffect, useRef, type ReactNode } from "react";
import { D2_TEXT as T } from "../text/d2jsp-text";
import type { TablePeriod, TableRow, Tables, TodayRow } from "./api";

/**
 * Awatary z forum, które trzyma strona licznika (d2jsp/strona.js wystawia `tmAvatars` na oknie strony); gra poza
 * stroną albo gracz bez awatara: kółko z pierwszą literą nicku, jak w rankingach strony.
 */
function avatarOf(uid: string | null): string | null {
  if (uid === null) return null;
  try {
    const all: unknown = Reflect.get(window.parent, "tmAvatars");
    const map: unknown =
      typeof all === "function" ? Reflect.apply(all, undefined, []) : null;
    const url: unknown =
      typeof map === "object" && map !== null ? Reflect.get(map, uid) : null;
    return typeof url === "string" && url !== "" ? url : null;
  } catch {
    return null;
  }
}

interface Who {
  nick: string;
  uid: string | null;
}

export function Avatar({ row }: { row: Who }) {
  const url = avatarOf(row.uid);
  return url === null ? (
    <span className="d2-av" aria-hidden="true">
      {row.nick.charAt(0).toUpperCase()}
    </span>
  ) : (
    <span
      className="d2-av"
      aria-hidden="true"
      style={{ backgroundImage: `url("${url.replace(/["\\]/g, "")}")` }}
    />
  );
}

/**
 * Wszyscy gracze z tabeli (Mateusz 25.11: „niech pokazuje wszystkich”, z przewijaniem); wiersz gracza wyróżniony.
 * Wcześniej 5 najlepszych i gracz pod spodem.
 */
function allAndMe<R extends Who>(rows: readonly R[], me: string | null) {
  const mine = me === null ? undefined : rows.find((r) => r.nick === me);
  return { shown: rows, mine };
}

/**
 * Okienko tabeli z własnym przewijaniem (wzór: okienko wyścigów na stronie, d2jsp/strona.js `.tmr ul`, 18.11):
 * nagłówek kolumn stoi, wiersze się przewijają; po otwarciu i zmianie zakładki wiersz gracza jest widoczny.
 */
function ScrollBox({
  children,
  mineKey,
  guest,
}: {
  children: ReactNode;
  mineKey: string;
  guest: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    const row = el?.querySelector<HTMLElement>(".contest-player");
    if (!el || !row) return;
    const head = el.querySelector("thead")?.getBoundingClientRect().height ?? 0;
    const r = row.getBoundingClientRect(),
      b = el.getBoundingClientRect();
    if (r.top >= b.top + head && r.bottom <= b.bottom) return;
    // Przewija tylko okienko, nie stronę: wiersz gracza mniej więcej na środek, a pierwszy widoczny wiersz cały,
    // tuż pod nagłówkiem (bez uciętego paska wiersza pod kreską).
    const rows = [...el.querySelectorAll<HTMLElement>("tbody tr")];
    const fit = Math.max(1, Math.floor((el.clientHeight - head) / r.height));
    const first =
      rows[Math.max(0, rows.indexOf(row) - Math.floor((fit - 1) / 2))] ?? row;
    el.scrollTop += first.getBoundingClientRect().top - b.top - head;
  }, [mineKey]);
  return (
    <div ref={box} className={guest ? "d2-table-box d2-guest" : "d2-table-box"}>
      {children}
    </div>
  );
}

type OnPlayer = (uid: string, okres: string, day: string | null) => void;

/** Nick w tabeli; klik otwiera „Skoki gracza” (wcześniej wyścigi na stronie). */
function Name({ row, onOpen }: { row: Who; onOpen: ((uid: string) => void) | null }) {
  const { uid } = row;
  return (
    <th scope="row" className="contest-name">
      {/* Awatar w nazwie, jak flaga w tabelach zawodów autora (.contest-who .flag-icon). */}
      <span className="contest-who">
        <Avatar row={row} />
        {uid === null || onOpen === null ? (
          row.nick
        ) : (
          <button type="button" className="d2-nick" title={T.tablePlayer(row.nick)} onClick={() => onOpen(uid)}>
            {row.nick}
          </button>
        )}
      </span>
    </th>
  );
}

function PlaceHead() {
  return (
    <th scope="col" className="contest-place">
      <span aria-hidden="true">{T.tablePlace}</span>
      <span className="sr-only">{T.tablePlaceLong}</span>
    </th>
  );
}

/** Tydzień, miesiąc albo rok: liczone dni, średnia na dzień (najlepsza na zielono), dzisiejsze skoki i suma. */
function Period({
  period,
  me,
  today,
  jumps,
  onPlayer,
}: {
  period: TablePeriod;
  me: string | null;
  today: readonly TodayRow[];
  jumps: number;
  onPlayer: OnPlayer;
}) {
  const { shown, mine } = allAndMe(period.rows, me);
  // Suma to najlepsze `dni` dni, więc średnia tylko z dni, które się liczą.
  const perDay = (r: TableRow) => Math.round(r.suma / Math.max(1, Math.min(r.dni, period.dni)));
  const best = Math.max(1, ...period.rows.map(perDay));
  const todayOf = new Map(today.map((r) => [r.nick, r.skoki]));
  return (
    <ScrollBox mineKey={`${period.k}${mine?.place ?? ""}`} guest={me === null}>
      <table className="contest-table d2-table">
        <caption className="sr-only">{T.periodName(period.key)}</caption>
        <thead>
          <tr>
            <PlaceHead />
            <th scope="col">{T.tableName}</th>
            <th scope="col" className="contest-total">
              {T.tableDays}
            </th>
            <th scope="col" className="contest-total">
              {T.tablePerDay}
            </th>
            <th scope="col" className="contest-total d2-hcol">
              {T.tableJumpsToday}
            </th>
            <th scope="col" className="contest-total">
              {T.tablePoints}
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.length === 0 && (
            <tr className="contest-row">
              <td colSpan={6}>{T.tableEmpty}</td>
            </tr>
          )}
          {shown.map((r) => (
            <tr key={r.nick} className={r === mine ? "contest-row contest-player" : "contest-row"}>
              <td className="contest-place">{`${r.place}.`}</td>
              <Name row={r} onOpen={(uid) => onPlayer(uid, period.key, null)} />
              <td className="contest-total">{T.daysOf(r.dni, period.dni)}</td>
              <td className={perDay(r) === best ? "contest-total d2-topavg" : "contest-total"}>{T.whole(perDay(r))}</td>
              <td className="contest-total d2-hcol">{T.jumpsOf(todayOf.get(r.nick) ?? 0, jumps)}</td>
              <td className="contest-total">{T.big(r.suma)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollBox>
  );
}

/** Dzisiaj: punkty z 2 najlepszych skoków na każdej skoczni, skoki i wynik dnia (Mateusz 14.11, proto/tabela-dnia). */
function Today({
  rows,
  me,
  jumps,
  onOpen,
}: {
  rows: readonly TodayRow[];
  me: string | null;
  jumps: number;
  onOpen: ((uid: string) => void) | null;
}) {
  const { shown, mine } = allAndMe(rows, me);
  return (
    <ScrollBox mineKey={`d${mine?.place ?? ""}`} guest={me === null}>
      <table className="contest-table d2-table">
        <caption className="sr-only">{T.tabs.d}</caption>
        <thead>
          <tr>
            <PlaceHead />
            <th scope="col">{T.tableName}</th>
            {T.groups.map((g) => (
              <th key={g} scope="col" className="contest-total d2-hcol">
                {g}
              </th>
            ))}
            <th scope="col" className="contest-total">
              {T.tableJumps}
            </th>
            <th scope="col" className="contest-total">
              {T.tableDay}
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.length === 0 && (
            <tr className="contest-row">
              <td colSpan={7}>{T.tableEmpty}</td>
            </tr>
          )}
          {shown.map((r) => (
            <tr
              key={r.nick}
              className={
                r === mine ? "contest-row contest-player" : "contest-row"
              }
            >
              <td className="contest-place">{`${r.place}.`}</td>
              <Name row={r} onOpen={onOpen} />
              {T.groups.map((g, i) => (
                <td key={g} className="contest-total d2-hcol">
                  {(r.uzyte?.[i] ?? 1) === 0
                    ? T.noJumps
                    : T.points(r.sumy[i] ?? 0)}
                </td>
              ))}
              <td className="contest-total">{T.jumpsOf(r.skoki, jumps)}</td>
              <td className="contest-total">{T.points(r.wynik)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollBox>
  );
}

export type Tab = "d" | "w" | "m" | "y";
const TABS: readonly Tab[] = ["d", "w", "m", "y"];
/** Zakładka z adresu (?tab=w): klik w lidera na stronie. */
export function tabFromUrl(): Tab {
  const t = new URLSearchParams(location.search).get("tab");
  return TABS.find((x) => x === t) ?? "d";
}
const SKI = { w: "nartyW", m: "nartyM", y: "nartyY" } as const;

/** Nad tabelą: nazwa okresu, narty do zdobycia, co się liczy i kiedy koniec (makieta proto/walka-o-skocznie). */
function About({ period, day }: { period: TablePeriod | null; day: string }) {
  if (period === null) {
    return (
      <div className="d2-okr">
        <span>
          <b>{T.dayName(day)}</b>
          {T.todayRule}
        </span>
      </div>
    );
  }
  return (
    <div className="d2-okr">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <use href={`#${SKI[period.k]}`} />
      </svg>
      <span>
        <b>{T.periodName(period.key)}</b>
        <span>{T.periodPrize[period.k]}</span>
        <span>{T.periodRule(period.dni, period.koniecTs - Date.now() / 1000)}</span>
      </span>
    </div>
  );
}

/**
 * Tabele na górze ekranu dnia, w stylu tabel zawodów autora (contest-table): Dziś, Tydzień, Miesiąc, Rok (Mateusz
 * 23.12: przeszły ze strony do gry). Dane pobiera ekran dnia (daily-screen.tsx), wspólnie z rekordami kart skoczni.
 */
export function WeekTable({
  data,
  me,
  jumps,
  tab,
  onTab,
  onPlayer,
}: {
  data: Tables | null;
  me: string | null;
  jumps: number;
  tab: Tab;
  onTab: (tab: Tab) => void;
  onPlayer: OnPlayer;
}) {
  if (data === null) return null;
  const today = data.dzis ?? [];
  const period = data.okresy.find((p) => p.k === tab) ?? null;
  const week = data.okresy.find((p) => p.k === "w");
  return (
    <section className="d2-tables" aria-label={T.tablesLabel}>
      <div className="d2-tabs">
        {TABS.map((t) => (
          <button key={t} type="button" className="d2-tab" aria-pressed={tab === t} onClick={() => onTab(t)}>
            {T.tabs[t]}
          </button>
        ))}
      </div>
      <About period={period} day={data.day} />
      {period ? (
        <Period period={period} me={me} today={today} jumps={jumps} onPlayer={onPlayer} />
      ) : (
        <Today rows={today} me={me} jumps={jumps} onOpen={week ? (uid) => onPlayer(uid, week.key, data.day) : null} />
      )}
    </section>
  );
}

import { useEffect, useState, type CSSProperties } from "react";
import { MAP_TEXT as M } from "../text/map-text";
import type { MapPrize, MapShift } from "./api";

/** Monety w trzech słupkach (środkowy, lewy, prawy) dla pięciu wielkości nagrody. */
const STACKS = [
  [2, 1, 0],
  [3, 2, 1],
  [4, 3, 2],
  [5, 4, 3],
  [6, 5, 4],
] as const;
function stackFor(prize: number): (typeof STACKS)[number] {
  if (prize <= 100) return STACKS[0];
  if (prize < 200) return STACKS[1];
  if (prize < 300) return STACKS[2];
  return prize < 450 ? STACKS[3] : STACKS[4];
}

/** Stosik monet w pikselach mapy, ten sam co przy skoczni: im większa nagroda, tym wyższy. */
function CoinStack({ prize }: { prize: number }) {
  const [middle, left, right] = stackFor(prize);
  const width = right > 0 ? 17 : 12;
  const piles = [
    { x: 6, coins: middle, up: 1 },
    { x: 0, coins: left, up: 0 },
    { x: 11, coins: right, up: 0 },
  ];
  return (
    <svg
      style={{ aspectRatio: `${width}/13` }}
      viewBox={`0 0 ${width} 13`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {piles.flatMap(({ x, coins, up }) =>
        Array.from({ length: coins }, (_, i) => {
          const y = 12 - i * 2 - up;
          return (
            <g key={`${x} ${y}`}>
              <rect x={x} y={y} width="6" height="1" fill="#8a5a0c" />
              <rect x={x} y={y - 1} width="6" height="1" fill={i === coins - 1 ? "#fff0a0" : "#ffcf3a"} />
              <rect x={x + 4} y={y - 1} width="2" height="1" fill="#e8a820" />
            </g>
          );
        }),
      )}
    </svg>
  );
}

/** Zegar godzin zarabiania: żółty, gdy skocznia właśnie zarabia. */
const Clock = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 13 13" shapeRendering="crispEdges" aria-hidden="true">
    <path d="M4 0h5v1h2v1h1v2h1v5h-1v2h-1v1H9v1H4v-1H2v-1H1V9H0V4h1V2h1V1h2z" fill={on ? "#ffd84d" : "#8f94b0"} />
    <path d="M4 1h5v1h2v2h1v5h-1v2H9v1H4v-1H2V9H1V4h1V2h2z" fill={on ? "#fffbe0" : "#20284e"} />
    <path d="M6 3h1v3h3v1H6z" fill={on ? "#3a2c06" : "#c3c9e6"} />
  </svg>
);

/** „100 na start + 5 nieudanych skoków po 25”. */
export function prizeText({ ile, start, skokow }: MapPrize): string {
  const each = (ile - start) / skokow;
  return M.prizeFrom(start, skokow, Number.isInteger(each) ? each : null);
}

const DAY = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" });
const HOUR = new Intl.DateTimeFormat("pl-PL", {
  timeZone: "Europe/Warsaw",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
});
const dayOf = (t: number) => DAY.format(t * 1000);
/** Godzina po polsku bez zera z przodu, „8:00”. */
const hour = (t: number) => HOUR.format(t * 1000).replace(/^0(?=\d)/, "");
/** Koniec o północy należy jeszcze do kończącego się dnia. */
const endHour = (t: number) => (hour(t) === "0:00" ? "24:00" : hour(t));

/** Kiedy skocznia zarabia: teraz albo najbliższy raz (świeci co dzień, więc najpóźniej jutro); chwile w sekundach. */
export function earning(shifts: readonly MapShift[], now: number): { on: boolean; text: string } {
  const next = shifts.find((s) => s.do > now);
  if (!next) return { on: false, text: M.earnsNoMore };
  const to = endHour(next.do);
  if (next.od <= now) return { on: true, text: M.earnsNow(next.naGodzine, to) };
  return { on: false, text: M.earnsLater(next.naGodzine, dayOf(next.od) === dayOf(now), hour(next.od), to) };
}

export function Earning({ shifts, now }: { shifts: readonly MapShift[]; now: number }) {
  const { on, text } = earning(shifts, now);
  return (
    <p className="mw-earn">
      <Clock on={on} />
      <span>{text}</span>
    </p>
  );
}

/** Nagroda, którą gracz właśnie dostał za przejęcie skoczni albo (`own`) za pobicie swojego wyniku na własnej. */
export const Prize = ({ prize, own }: { prize: MapPrize; own: boolean }) => (
  <div className="mw-prize won">
    <span className="mw-stack">
      <CoinStack prize={prize.ile} />
    </span>
    <span>
      <b>+{prize.ile}</b> {own ? M.prizeForOwn : M.prizeFor}
      <small>{prizeText(prize)}</small>
    </span>
  </div>
);

/** Tyle po otwarciu okna nagroda przeskakuje na nową liczbę: ostatnia moneta już leży na stosiku. */
const JUMP_MS = 900;

/** Nieudany skok: monety spadają na stosik, a nagroda rośnie na oczach gracza. */
export function Added({ added, prize, hill }: { added: number; prize: number | null; hill: string }) {
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLanded(true), JUMP_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="mw-prize">
      <span className="mw-stack">
        <CoinStack prize={prize ?? added} />
        <i />
        <i />
        <i />
      </span>
      <span>
        {M.adding} <b>+{added}</b> {M.addingTo}
        {prize !== null && (
          <small>
            {M.prizeNow(hill)}
            <b className={landed ? "hop" : undefined}>{landed ? prize : prize - added}</b>
          </small>
        )}
      </span>
    </div>
  );
}

/** Stały rozrzut monet, bez losowania przy każdym rysowaniu; 0–1. */
const spread = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const rainCoins = (prize: number) => Math.min(60, Math.round(prize / 5));

/** Monety sypiące się za oknem po przejęciu: im większa nagroda, tym więcej. */
export const CoinRain = ({ prize }: { prize: number }) => (
  <div className="mw-rain" aria-hidden="true">
    {Array.from({ length: rainCoins(prize) }, (_, i) => {
      const style: CSSProperties & { "--o": string } = {
        left: `${spread(i, 3) * 100}%`,
        animationDelay: `${(spread(i, 4) * 0.7).toFixed(2)}s`,
        "--o": `${Math.round(spread(i, 5) * 60 - 30)}px`,
      };
      return <i key={i} style={style} />;
    })}
  </div>
);

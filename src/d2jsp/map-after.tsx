import { useEffect, useRef, useState, type ReactNode } from "react";
import { D2_TEXT as T } from "../text/d2jsp-text";
import { MAP_TEXT as M } from "../text/map-text";
import { session, type MapRow, type MapSaved, type MapShift, type MapTicket } from "./api";
import { Added, CoinRain, Earning, Prize } from "./coins";
import { Avatar } from "./week-table";

/** Wynik policzony przez grę przy lądowaniu; widać go, zanim odpowie serwer. */
export interface GameScore {
  p: number;
  m: number;
  fell: boolean;
}
type Reply = MapSaved | { error: string } | undefined;

/** Tyle po skoku przyciski jeszcze nie działają: klik kończący skok nie może od razu zacząć następnego. */
const GUARD_MS = 400;

function titleOf(ticket: MapTicket | null, reply: Reply, waiting: boolean): string {
  if (!ticket) return M.trial;
  if (!reply) return waiting ? M.waiting : M.saving;
  if ("error" in reply) return reply.error;
  if (reply.wynik === "zdobyta") return M.won;
  if (reply.wynik === "poprawiona") return M.improved;
  if (reply.wynik === "kopia") return M.copy;
  if (reply.wynik === "poKoncu") return M.over;
  if (reply.p <= 0 || !reply.cel) return M.noPoints;
  const short = Math.round((reply.cel.p - reply.p) * 10) / 10;
  return short > 0 ? M.short(short) : M.equal;
}

function Score({ label, p, children }: { label: ReactNode; p: number; children: ReactNode }) {
  return (
    <span>
      {label}
      <b>
        {M.points(p)} <small>pkt</small>
      </b>
      <u>{children}</u>
    </span>
  );
}

/** Dłuższa nazwa kolumny na komputerze, krótsza na telefonie. */
const Head = ({ long, short }: { long: string; short: string }) => (
  <th className="n">
    <span className="dl">{long}</span>
    <span className="kr">{short}</span>
  </th>
);

function HillTable({ rows }: { rows: readonly MapRow[] }) {
  const me = session()?.konto.uid ?? null;
  const mine = useRef<HTMLTableRowElement>(null);
  // Długa tabela: własny wiersz od razu na widoku.
  // Klamry są potrzebne: nowe Chromium oddaje ze scrollIntoView obietnicę, a React wziąłby ją za sprzątanie.
  useEffect(() => {
    mine.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <table>
      <thead>
        <tr>
          <th>{M.place}</th>
          <th>{M.player}</th>
          <Head long={M.distance} short={M.distanceShort} />
          <th className="n">{M.pts}</th>
          <Head long={M.jumpsToday} short={M.jumpsTodayShort} />
          <Head long={M.jumpsAll} short={M.jumpsAllShort} />
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => {
          const ja = me !== null && r.uid === me;
          return (
            <tr key={r.uid ?? r.nick} className={ja ? "ja" : undefined} ref={ja ? mine : undefined}>
              <td>{i + 1}.</td>
              <td className="who">
                <Avatar row={r} />
                {r.nick}
              </td>
              <td className="n">
                {r.m === null ? "–" : M.meters(r.m)}
                {r.m !== null && <span className="dl"> m</span>}
              </td>
              <td className="n">{r.m === null ? "–" : M.points(r.p)}</td>
              <td className="n">{r.d}</td>
              <td className="n">{r.l}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Dwa wyniki obok siebie: skok gracza i to, co było do pobicia. */
function Scores({ game, saved }: { game: GameScore | null; saved: MapSaved | null }) {
  const mine = saved ?? game;
  const cel = saved?.cel ?? null;
  const weaker = cel ? Math.round((cel.p0 - cel.p) * 10) / 10 : 0;
  return (
    <div className="mw-two">
      {mine && (
        <Score label={M.yourJump} p={mine.p}>
          {M.meters(mine.m)} m{mine.fell ? ` · ${M.fell}` : ""}
        </Score>
      )}
      {cel && (
        <Score
          label={
            <>
              {cel.moj ? M.yourBest : M.toBeat}
              {weaker > 0 && (
                <span className="st">
                  <s>{M.points(cel.p0)}</s> −{String(weaker).replace(".", ",")}
                </span>
              )}
            </>
          }
          p={cel.p}
        >
          {M.meters(cel.m)} m{cel.moj ? "" : ` · ${cel.nick}`}
        </Score>
      )}
      {saved && !cel && (
        <span>
          {M.toBeat}
          <u>{M.empty}</u>
        </span>
      )}
    </div>
  );
}

/** Co skok dał: nagrodę za przejęcie albo pobicie swojego wyniku i godziny zarabiania, albo monety dorzucone do nagrody. */
function Coins({ saved, shifts, name }: { saved: MapSaved; shifts: readonly MapShift[] | undefined; name: string }) {
  if (saved.wynik === "zdobyta" || saved.wynik === "poprawiona") {
    return (
      <>
        {saved.nag && <Prize prize={saved.nag} own={saved.wynik === "poprawiona"} />}
        {shifts && <Earning shifts={shifts} now={saved.stan.czas} />}
      </>
    );
  }
  const added = saved.dorzut ?? 0;
  return added > 0 ? <Added added={added} prize={saved.pula ?? null} hill={name} /> : null;
}

/** Część okna z odpowiedzi serwera: monety i tabela skoczni. */
function AfterSaved({ saved, name }: { saved: MapSaved; name: string }) {
  const hill = saved.stan.skocznie.find((h) => h.id === saved.hill);
  if (!hill) return null;
  return (
    <>
      <Coins saved={saved} shifts={hill.swieci} name={name} />
      {hill.tab.length > 0 && (
        <div className="mw-tab">
          <HillTable rows={hill.tab} />
        </div>
      )}
    </>
  );
}

/** Okno po skoku z mapy nad obrazem gry: wynik, tabela skoczni, „Jeszcze raz” i „Wróć na mapę”. */
export function AfterJump({
  name,
  ticket,
  game,
  reply,
  waiting,
  onAgain,
  onBack,
}: {
  /** Nazwa skoczni. */
  name: string;
  ticket: MapTicket | null;
  game: GameScore | null;
  reply: Reply;
  waiting: boolean;
  onAgain: () => void;
  onBack: () => void;
}) {
  const saved = reply && !("error" in reply) ? reply : null;
  const won = saved?.wynik === "zdobyta" || saved?.wynik === "poprawiona";
  const limit = saved?.limit ?? ticket?.limit ?? 0;
  const used = Math.max(saved?.dzis ?? 0, ticket?.n ?? 0);
  const done = ticket !== null && used >= limit;
  const [ready, setReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus();
    const timer = setTimeout(() => setReady(true), GUARD_MS);
    return () => clearTimeout(timer);
  }, []);
  // Klawisze nie idą do gry pod oknem (Esc otwierałby jej menu); Esc wraca na mapę.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === "Escape" && ready) onBack();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onBack, ready]);
  return (
    <div className="mw-back">
      {saved?.nag && <CoinRain prize={saved.nag.ile} />}
      <div
        className={won ? "mw ok" : "mw"}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mw-t"
        tabIndex={-1}
        ref={box}
      >
        <h2 id="mw-t" role="status">
          {titleOf(ticket, reply, waiting)}
        </h2>
        <div className={ticket ? "mw-body mw-res" : "mw-body mw-trial"}>
          <Scores game={game} saved={saved} />
          {saved && <AfterSaved saved={saved} name={name} />}
          {!ticket && <p>{M.trialNote}</p>}
        </div>
        <div className="mw-act">
          {!done && (
            <button
              type="button"
              className={won ? undefined : "gl"}
              disabled={!ready || starting}
              onClick={() => {
                setStarting(true);
                onAgain();
              }}
            >
              {starting ? T.starting : M.again}
              <small>{ticket ? M.jumpOf(used + 1, limit) : M.trialSmall}</small>
            </button>
          )}
          <button type="button" className={won || done ? "gl" : undefined} disabled={!ready} onClick={onBack}>
            {M.back}
            {done && <small>{M.allUsed(limit)}</small>}
          </button>
        </div>
      </div>
    </div>
  );
}

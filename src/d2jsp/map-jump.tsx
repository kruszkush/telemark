import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import type { HillChoice } from "../game/hill-choice";
import { encodeInputs } from "../storage/input-codec";
import { withJump, withSettings } from "../storage/save-data";
import { D2_TEXT as T } from "../text/d2jsp-text";
import { MAP_TEXT as M } from "../text/map-text";
import { UI_TEXT } from "../text/ui-text";
import { useStoredSave } from "../ui/app";
import type { ContestJump } from "../ui/jump-screen";
import {
  isWaiting,
  login,
  logout,
  onSaved,
  redeem,
  register,
  resendPending,
  savedMapJump,
  sendJump,
  session,
  startMapJump,
  type MapTicket,
} from "./api";
import { AccountPart, TesterPassword } from "./daily-screen";
import { dayOf } from "./daily";
import { ownHill, scoreDailyInputs } from "./jump-check";
import { JumpFrame } from "./jump-frame";
import { AfterJump, type GameScore } from "./map-after";
import { jumperNick } from "./nick";
import { useDay } from "./use-day";
import { windCounts, type WindScore } from "./wind-points";

/** Skocznia z adresu (?mapa=own-23), gdy grę otwiera mapa strony. */
export function mapHillFromUrl(): HillChoice | null {
  const id = new URLSearchParams(location.search).get("mapa");
  return id === null ? null : (ownHill(id) ?? null);
}

/** Woła funkcję, którą strona z mapą wystawia grze w oknie (d2jsp/strona.js); poza stroną nic nie robi. */
function callPage(name: "tmZamknij" | "tmSzczytStan" | "tmSzczytBilet", ...args: unknown[]): void {
  try {
    const fn: unknown = Reflect.get(window.parent, name);
    if (typeof fn === "function") Reflect.apply(fn, undefined, args);
  } catch {
    // Gra otwarta poza stroną licznika: nie ma komu powiedzieć.
  }
}
const backToMap = () => callPage("tmZamknij");

type Phase =
  /** Logowanie albo skok na próbę: gość, konto niezweryfikowane, hasło testerów. */
  | { kind: "enter" }
  | { kind: "starting" }
  | { kind: "refused"; text: string }
  | { kind: "jump"; ticket: MapTicket | null; key: number };

/** Skok z mapy: bilet, skok i okno po skoku; „Jeszcze raz” bierze nowy bilet na tę samą skocznię. */
export function MapJump({ hill }: { hill: HillChoice }) {
  const [phase, setPhase] = useState<Phase>(session() ? { kind: "starting" } : { kind: "enter" });
  const day = useDay();
  const stored = useStoredSave();
  const { reload } = day;
  const keyRef = useRef(0);
  const start = useCallback(() => {
    void startMapJump(hill.id).then((r) => {
      if (r.ok) {
        callPage("tmSzczytBilet", r.j.n);
        setPhase({ kind: "jump", ticket: r.j, key: ++keyRef.current });
      } else if (r.status === 401 || r.status === 403) {
        // Gość, konto bez weryfikacji albo brak hasła testerów: ekran wejścia powie, czego brakuje.
        reload();
        setPhase({ kind: "enter" });
      } else {
        setPhase({ kind: "refused", text: r.j.error ?? T.offline });
      }
    });
  }, [hill, reload]);
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    resendPending();
    if (session()) start();
  }, [start]);
  useLayoutEffect(() => {
    document.title = `${M.title}: ${hill.name}`;
  }, [hill]);

  if (phase.kind === "jump") {
    return (
      <Jump
        key={phase.key}
        hill={hill}
        ticket={phase.ticket}
        stored={stored}
        focusOnEntry={phase.key > 1}
        onAgain={() => (phase.ticket ? start() : setPhase({ ...phase, key: ++keyRef.current }))}
      />
    );
  }
  const enter = async (call: Promise<string | null>) => {
    const err = await call;
    if (err === null) {
      setPhase({ kind: "starting" });
      start();
    }
    return err;
  };
  return (
    <main className="screen d2-map-enter">
      <h1 className="hill-section-title d2-sec">{UI_TEXT.hillLabel(hill.name, hill.kPointM)}</h1>
      {phase.kind === "starting" && <p className="note">{T.starting}</p>}
      {phase.kind === "refused" && <p className="note d2-warn">{phase.text}</p>}
      {phase.kind === "enter" && (
        <div>
          {day.needsTester ? (
            <TesterPassword
              onSaved={() => {
                reload();
                if (session()) start();
              }}
            />
          ) : (
            <>
              {day.loadError !== null && <p className="note d2-warn">{day.loadError}</p>}
              {!day.day?.konto && <p className="note">{M.loginWhy}</p>}
              <button
                type="button"
                className="pixel-button"
                onClick={() => setPhase({ kind: "jump", ticket: null, key: ++keyRef.current })}
              >
                {T.trial}
              </button>
              {day.day && (
                <AccountPart
                  day={day.day}
                  account={session()?.konto ?? null}
                  onLogin={(n, p) => enter(login(n, p))}
                  onRegister={(n, p) => enter(register(n, p))}
                  onRedeem={(n, c, p) => enter(redeem(n, c, p))}
                  onLogout={() => void logout().then(reload)}
                />
              )}
            </>
          )}
        </div>
      )}
      <button type="button" className="pixel-button" onClick={backToMap}>
        {M.back}
      </button>
    </main>
  );
}

/** Jeden skok; po nim okno z wynikiem nad obrazem gry. */
function Jump({
  hill,
  ticket,
  stored,
  focusOnEntry,
  onAgain,
}: {
  hill: HillChoice;
  stored: ReturnType<typeof useStoredSave>;
  ticket: MapTicket | null;
  focusOnEntry: boolean;
  onAgain: () => void;
}) {
  const { save, update } = stored;
  const [wind, setWind] = useState<WindScore | null>(null);
  const [game, setGame] = useState<GameScore | null>(null);
  const [over, setOver] = useState(false);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const gid = ticket?.gid ?? null;
  useEffect(
    () =>
      onSaved(() => {
        const r = gid === null ? undefined : savedMapJump(gid);
        if (r && !("error" in r)) callPage("tmSzczytStan", r.stan);
        redraw();
      }),
    [gid],
  );
  const name = jumperNick(ticket ? (session()?.konto.nick ?? "") : "") || UI_TEXT.hud.playerName;
  const contest: ContestJump = {
    hudName: name,
    outfit: save.settings.outfit,
    leader: false,
    cpu: null,
    onNext: () => {
      setOver(true);
      return true;
    },
    onLeave: backToMap,
    onEnd: backToMap,
    hud: null,
    wind,
    holder: name,
    exit: { label: ticket ? M.exit : M.back, go: backToMap },
    waitOnGate: true,
    ...(ticket ? { seed: ticket.seed } : {}),
    onTouchdown: (jump, inputs) => {
      const L = jump.state.logic;
      const day = ticket ? ticket.day : dayOf(Date.now());
      const scored = windCounts(day) ? scoreDailyInputs(hill, ticket ? ticket.seed : jump.seed, inputs, day) : null;
      setWind(scored);
      const p = scored ? scored.pointsWithWind : L.points;
      setGame({ p: Math.max(0, p), m: L.distanceHalfM, fell: L.fallType !== 0 });
      if (ticket) sendJump(ticket, encodeInputs(inputs), { p, m: L.distanceM });
    },
  };
  return (
    <>
      <JumpFrame
        hill={hill}
        // Pod oknem po skoku klawisze gry nie działają, więc jej podpowiedzi („kliknij: jeszcze raz”) znikają.
        save={over ? withSettings(save, { hillHints: false }) : save}
        onSettings={(change) => update((prev) => withSettings(prev, change))}
        onFinished={(result) => {
          update((prev) => withJump(prev, hill.id, result, new Date(), name));
          // Gra zwolniła już myszkę (jump-runs.ts: finish), więc okno da się klikać.
          setOver(true);
        }}
        onExit={backToMap}
        focusOnEntry={focusOnEntry}
        contest={contest}
      />
      {over && (
        <AfterJump
          ticket={ticket}
          game={game}
          reply={gid === null ? undefined : savedMapJump(gid)}
          waiting={gid !== null && isWaiting(gid)}
          onAgain={onAgain}
          onBack={backToMap}
        />
      )}
    </>
  );
}

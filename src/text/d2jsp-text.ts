/** Teksty trybu „Skocznie dnia” na stronie licznika d2jsp (ustalenia: docs/zasady_d2jsp.md). */

const pts = (p: number) => p.toFixed(1).replace(".", ",");
const meters = (m: number) => m.toFixed(1).replace(".", ",");
/**
 * Tydzień ISO "wRRRR-TT" jak na stronie licznika (d2jsp/strona.js weekName): „Listopad · tydzień 3”, miesiąc czwartku,
 * tydzień 1 = ten z 1. dniem miesiąca.
 */
function weekName(key: string, months: readonly string[]): string {
  const DAY = 864e5;
  const mondayOf = (t: number) => t - ((new Date(t).getUTCDay() + 6) % 7) * DAY;
  const year = Number(key.slice(1, 5)),
    week = Number(key.slice(6));
  const mon = mondayOf(Date.UTC(year, 0, 4)) + 7 * (week - 1) * DAY;
  const thu = new Date(mon + 3 * DAY);
  const first = mondayOf(Date.UTC(thu.getUTCFullYear(), thu.getUTCMonth(), 1));
  return `${months[thu.getUTCMonth()] ?? ""} · tydzień ${Math.round((mon - first) / (7 * DAY)) + 1}`;
}

const MONTHS = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
const MONTHS_OF = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
const DAYS = ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"];
/** Nazwa okresu z klucza: „Rok 2026”, „Grudzień 2026”, „Grudzień · tydzień 4”. */
const periodName = (key: string): string =>
  key.startsWith("y")
    ? `Rok ${key.slice(1)}`
    : key.startsWith("m")
      ? `${MONTHS[Number(key.slice(6, 8)) - 1] ?? ""} ${key.slice(1, 5)}`
      : weekName(key, MONTHS);

export const D2_TEXT = {
  title: "Skocznie dnia",
  // Opis zasad w trzech częściach: środkowa (co się liczy) na czerwono (Mateusz 15.11, .d2-key).
  rulesStart: "Codziennie o północy losowane są 3 nowe skocznie: mała, średnia i mamucia. Na każdej możesz oddać 10 skoków.",
  rulesKey: "Do punktacji liczą się dwa najlepsze skoki z każdej skoczni", // „dwa” słowem: 2 w czcionce gry wygląda jak Z
  rules:
    ", a wynik dnia to suma tych sześciu skoków. Gra sama wybiera skocznię: 2 skoki na małej, 2 na średniej, 2 na mamuciej i od nowa, więc pełny wynik dnia masz już po 6 skokach.",
  // Zdanie o wietrze wg zasad dnia (wind-points.ts WIND_PERIODS).
  rulesWindPoints:
    "Każdy z 10 skoków ma inny wiatr, ale te same wiatry dostają wszyscy gracze. Za wiatr w plecy gra dodaje punkty, a za wiatr pod narty odejmuje, tyle, ile metrów ten wiatr zabrał albo dodał na tej skoczni.",
  rulesOneWind:
    "Każda skocznia ma dziś swój wiatr, ten sam we wszystkich 10 skokach i u wszystkich graczy. Wiatr nie dodaje ani nie odejmuje punktów.",
  groups: ["Mała", "Średnia", "Mamucia"] as const,
  loading: "Wczytywanie skoczni dnia…",
  offline: "Brak połączenia z serwerem. Spróbuj za chwilę.",
  noConnection: "Brak połączenia z serwerem.",
  loginFailed: "Nie udało się zalogować.",
  jumpRefused: "Serwer nie przyjął skoku.",
  jumpLost: "Skok nie dotarł do serwera w 10 minut i przepadł.",
  retry: "Spróbuj ponownie",
  newVersion: "Jest nowa wersja gry. Odśwież stronę (F5), żeby skoki się liczyły.",
  loggedAs: (nick: string) => `Skaczesz jako ${nick}.`,
  logout: "Wyloguj",
  loginTitle: "Konto: zaloguj się albo załóż",
  nick: "Nick",
  password: "Hasło",
  login: "Zaloguj",
  loggingIn: "Logowanie…",
  register: "Załóż konto",
  registering: "Zakładanie konta…",
  // Kod od admina jak w Lotniku (lotnik/konto.js: showForm z withCode).
  haveCode: "Mam kod od admina",
  codeBack: "Wróć",
  codeHint: "Kod od admina: wpisz nick, kod i nowe hasło. Hasło zmieni się też w Lotniku.",
  code: "Kod od admina",
  newPassword: "Nowe hasło (min. 6 znaków)",
  setPassword: "Ustaw hasło",
  settingPassword: "Ustawianie hasła…",
  loginHint:
    "Konto Lotnika działa też tutaj. Nie masz go? Wpisz nick taki sam jak na d2jsp i hasło (min. 6 znaków), potem „Załóż konto”.",
  // Weryfikacja konta jak w Lotniku (lotnik/konto.js: showAccount).
  unverified: "⚠ Konto niezweryfikowane",
  unverifiedWhy: "Skoki dnia liczą się dopiero po weryfikacji. Do tego czasu skaczesz na próbę.",
  copyHint: "kliknij kod, aby skopiować",
  verifyHow: "Wklej kod w nowym poście w temacie licznika na forum d2jsp. Sprawdzenie trwa około 2 godzin.",
  sameNick: "NICK MUSI BYĆ TAKI SAM JAK NA D2JSP",
  verify: "Zweryfikuj",
  verifyMore:
    "„Zweryfikuj” kopiuje kod i otwiera temat licznika na forum. Edycji starego posta nie widać, musi być nowy post.",
  verifyPending: "⏳ Weryfikacja w toku",
  verifyPendingHow: "Zwykle trwa około 2 godzin. Nic więcej nie musisz robić.",
  verifySlow:
    "Długo to trwa. Sprawdź, czy nick na d2jsp jest taki sam jak tu i czy kod jest w nowym poście (edycji nie widać).",
  verifyAgain: "Otwórz temat jeszcze raz",
  codeLabel: "kod",
  copied: (kod: string) => `Kod ${kod} skopiowany, wklej go w nowym poście.`,
  copyFailed: (kod: string) => `Nie udało się skopiować, przepisz kod ${kod} w poście.`,
  verified: "✓ Konto zweryfikowane",
  verifiedWhy: "Twoje skoki dnia trafiają do tabel, a nick jest zarezerwowany.",
  testerPassword: "Hasło testerów (strona testowa)",
  testerSave: "Zapisz hasło testerów",
  testerNeeded: "Serwer testowy wymaga hasła testerów.",
  guestNote: "Bez konta skaczesz na losowym wietrze, a skoki nie trafiają do tabel.",
  used: (n: number, limit: number) => `Skoki: ${n} z ${limit}`,
  noJumpYet: "Jeszcze bez skoku.",
  // Ekran dnia wg makiety proto/uklad-dnia (Mateusz 14.11): nazwa gry z datą, karty skoczni z rekordami.
  gameTitle: "Telemark",
  dateLine: (day: string) => {
    const [y, m, d] = day.split("-").map(Number);
    const dow = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1)).getUTCDay();
    return `${DAYS[dow] ?? ""} ${d ?? ""}.${String(m ?? "").padStart(2, "0")}`;
  },
  recordDay: "Rekord dnia",
  recordHill: "Rekord skoczni",
  recordNone: "jeszcze nikt",
  shortDate: (day: string) => `${Number(day.slice(8, 10))}.${day.slice(5, 7)}`,
  yourBest: "Twoje 2 najlepsze skoki",
  fell: "upadek",
  hillSumLabel: "Razem (2 najlepsze)",
  metersUnit: (m: number) => `${meters(m)} m`,
  pointsUnit: (p: number) => `${pts(p)} pkt`,
  jump: (n: number, limit: number) => `Skacz (skok ${n} z ${limit})`,
  /** Przycisk na karcie skoczni: duże „Skacz”, obok mniejszym numer skoku albo „na próbę”. */
  jumpBig: "Skacz",
  jumpCount: (n: number, limit: number) => `skok ${n} z ${limit}`,
  trialSmall: "na próbę",
  /** Szary przycisk bez działania na karcie skoczni, która nie jest następna w kolejce 2-2-2. */
  waiting: "Czeka w kolejce",
  allUsed: "Komplet skoków",
  trial: "Skacz na próbę",
  dayTotal: (p: number) => `Wynik dnia: ${pts(p)} pkt`,
  starting: "Wychodzisz na belkę…",
  usedNote:
    "Skok liczy się od wyjścia na belkę: wyjście z gry albo zamknięcie strony w trakcie go zużywa. Na skoczni treningowej możesz skakać do woli, żeby nauczyć się gry; te skoki nie trafiają do tabel.",
  settings: "Ustawienia",
  howTo: "Jak skakać",
  about: "O grze i autorze",
  exit: "Wróć do skoczni dnia (ten skok przepada)",
  exitTrial: "Wróć do skoczni dnia",
  leaveTitle: "Na pewno wyjść?",
  leaveText: (n: number, limit: number) =>
    `Skok ${n} z ${limit} jeszcze trwa. Jeśli teraz wyjdziesz, przepadnie bez wyniku i nie da się go powtórzyć.`,
  leaveTrial: "Skok na próbę jeszcze trwa. Jeśli teraz wyjdziesz, przerwiesz go.",
  leaveStay: "Skacz dalej",
  leaveGo: "Wyjdź",
  leaveGoSmall: "skok przepadnie",
  sending: "Wysyłanie skoku do serwera…",
  saved: (m: number, p: number, place: number, of: number, group: string) =>
    `Zapisany skok: ${meters(m)} m, ${pts(p)} pkt. Dzisiaj na skoczni (${group.toLowerCase()}): miejsce ${place} z ${of}.`,
  differs: (game: number, server: number) =>
    `Uwaga: gra policzyła ${pts(game)} pkt, serwer ${pts(server)} pkt. Liczy się wynik serwera.`,
  trialResult: (m: number, p: number) => `Skok na próbę: ${meters(m)} m, ${pts(p)} pkt (bez zapisu).`,
  trainingTitle: "Trening",
  trainingNote: "bez limitu i bez zapisu",
  training: "Skacz na treningu",
  trainingShort: "Skacz",
  trainingResult: (m: number, p: number) => `Skok treningowy: ${meters(m)} m, ${pts(p)} pkt (bez zapisu).`,
  /** Zakładki tabel i opis okresu nad tabelą (makieta proto/walka-o-skocznie: „Dziś”, „Tydzień”, „Miesiąc”, „Rok”). */
  tabs: { d: "Dziś", w: "Tydzień", m: "Miesiąc", y: "Rok" },
  periodName,
  periodPrize: {
    w: "Do zdobycia złote narty tygodnia",
    m: "Do zdobycia fioletowe narty miesiąca",
    y: "Do zdobycia niebieskie narty roku",
  },
  /** Ile się liczy i ile zostało (sekundy do końca okresu). */
  periodRule: (days: number, left: number) => {
    const d = Math.floor(left / 86400),
      h = Math.max(1, Math.floor(left / 3600));
    return `Liczy się ${days} najlepszych dni · koniec za ${d === 0 ? `${h} h` : d === 1 ? "1 dzień" : `${d} dni`}`;
  },
  dayName: (day: string) => `${DAYS[new Date(`${day}T12:00:00Z`).getUTCDay()] ?? ""} ${Number(day.slice(8, 10))} ${MONTHS_OF[Number(day.slice(5, 7)) - 1] ?? ""}`,
  todayRule: "Liczą się dwa najlepsze skoki z każdej skoczni · koniec o północy",
  tablePerDay: "Na dzień",
  tableJumpsToday: "Skoki dziś",
  tablePlayer: (nick: string) => `Skoki gracza ${nick}`,
  daysOf: (n: number, all: number) => `${n}/${all}`, // „z” w czcionce gry wygląda jak 2
  whole: (p: number) => p.toLocaleString("pl-PL", { useGrouping: "always" }),
  big: (p: number) =>
    p.toLocaleString("pl-PL", { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: "always" }),
  tablePlace: "#",
  tablePlaceLong: "Miejsce",
  tableName: "Gracz",
  tablePoints: "Punkty",
  tableEmpty: "Jeszcze nikt nie skakał.",
  noJumps: "–",
  dayDone: "Wszystkie skoki na dziś wykorzystane. Nowe skocznie jutro.",
  tablesLabel: "Tabele",
  tableDays: "Dni",
  tableJumps: "Skoki",
  tableDay: "Dzień",
  jumpsOf: (n: number, all: number) => `${n}/${all}`,
  aboutFork: [
    {
      title: "Skocznie dnia",
      text: "Przeróbka Telemarka do skoczni dnia na stronie licznika d2jsp: kruszkush. Kod przeróbki, też na licencji GPL-3.0-or-later: github.com/kruszkush/telemark.",
    },
  ],
  watchTitle: (nick: string, day: string) => `Skok: ${nick}, ${day}`,
  watchError: "Nie udało się wczytać skoku.",
  // Ekran „Skoki gracza” (player-screen.tsx, Mateusz 14.11: sprawdzić oszusta na wielu skokach).
  playerTitle: "Skoki gracza",
  playerLoading: "Wczytywanie skoków…",
  playerError: "Nie udało się wczytać skoków gracza.",
  playerPeriod: (key: string, sum: number, n: number) => {
    return `${periodName(key)}: ${pts(sum)} pkt (liczy się ${n} najlepszych dni).`;
  },
  playerDays: "Dni",
  playerNoDays: "W tym okresie bez skoków.",
  playerDay: (day: string) => `${Number(day.slice(8, 10))}.${day.slice(5, 7)}`,
  playerDayTitle: (day: string, p: number) => `${Number(day.slice(8, 10))}.${day.slice(5, 7)}.${day.slice(0, 4)}: wynik dnia ${pts(p)} pkt`,
  playerCountedDay: "liczony do okresu",
  playerCounted: "liczony",
  playerUnfinished: "nie dokończony (bez wyniku)",
  playerNoHillJumps: "Bez skoków.",
  playerToday: "Dzisiejsze skoki można obejrzeć od jutra (dziś każdy ma ten sam wiatr).",
  playerWatch: (n: number) => `Obejrzyj skok ${n}.`,
  playIcon: "▶",
  playerJump: (n: number, m: number, p: number, fell: boolean) =>
    `${n}. ${meters(m)} m, ${pts(p)} pkt${fell ? ", upadek" : ""}`,
  back: "Wróć",
  backToPlayer: "Wróć do skoków gracza",
  watchBack: "Zamknij",
  points: pts,
  meters,
};

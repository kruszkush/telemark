/** Teksty skoku z mapy „Szczytowanie tygodnia” (docs/plan_szczytowanie.md, „Okno po skoku: wszystkie stany”). */
const one = (x: number) => x.toFixed(1).replace(".", ",");

const failedJumps = (n: number) => {
  const few = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
  if (n === 1) return "1\u00a0nieudany skok";
  return few ? `${n}\u00a0nieudane skoki` : `${n}\u00a0nieudanych skoków`;
};

export const MAP_TEXT = {
  title: "Szczytowanie tygodnia",
  back: "Wróć na mapę",
  exit: "Wróć na mapę (ten skok przepada)",
  again: "Jeszcze raz",
  jumpOf: (n: number, limit: number) => `skok ${n} z ${limit}`,
  allUsed: (limit: number) => `${limit} z ${limit} skoków`,
  trialSmall: "próba, inny wiatr",
  saving: "Zapisuję skok…",
  waiting: "Brak połączenia, wyślę ponownie",
  won: "Skocznia jest Twoja!",
  improved: "Wynik poprawiony!",
  short: (d: number) => `Zabrakło ${one(d)} punktu`,
  equal: "Tyle samo punktów to za mało",
  noPoints: "Zero punktów nie wystarczy",
  copy: "Ten skok powtarza wcześniejszy, więc się nie liczy",
  over: "Tydzień już się skończył, skok się nie liczy",
  trial: "Skok na próbę",
  trialNote: "Ten skok nie liczy się na mapie. Zaloguj się, żeby zdobywać skocznie.",
  yourJump: "Twój skok",
  toBeat: "Do pobicia",
  yourBest: "Twój najlepszy",
  empty: "nikt tu jeszcze nie skakał",
  fell: "upadek",
  prizeFor: "za przejęcie",
  prizeForOwn: "za pobicie swojego wyniku",
  /**
   * Z czego jest nagroda: `each` to kwota za jeden skok, null, gdy skoki dorzucały po różne kwoty. Twarde spacje
   * (\u00a0) trzymają liczbę przy jej słowie, gdy na telefonie tekst łamie się na dwie linie.
   */
  prizeFrom: (start: number, jumps: number, each: number | null) =>
    jumps > 0
      ? `${start} na start +\u00a0${failedJumps(jumps)}${each === null ? "" : ` po\u00a0${each}`}`
      : `${start} na start, nikt jeszcze nie dorzucił`,
  adding: "Dorzucasz",
  addingTo: "do nagrody",
  prizeNow: (hill: string) => `Za przejęcie ${hill} daje teraz`,
  earnsNow: (rate: number, to: string) => `Zarabia Ci ${rate} na godzinę, dziś do ${to}`,
  earnsLater: (rate: number, today: boolean, from: string, to: string) =>
    `Zarobi Ci ${rate} na godzinę, ${today ? "dziś" : "jutro"} od ${from} do ${to}`,
  earnsNoMore: "W tym tygodniu już nie zarabia",
  points: one,
  meters: one,
  place: "#",
  player: "Gracz",
  distance: "Odległość",
  distanceShort: "Metry",
  pts: "Punkty",
  jumpsToday: "Skoki dziś",
  jumpsTodayShort: "Dziś",
  jumpsAll: "Łącznie",
  jumpsAllShort: "Razem",
  loginWhy: "Zaloguj się, żeby zdobyć tę skocznię. Bez konta możesz skoczyć na próbę, przy innym wietrze.",
};

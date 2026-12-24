import { describe, expect, it } from "vitest";
import { earning, prizeText, rainCoins } from "./coins";

const prize = (ile: number, skokow: number) =>
  prizeText({ ile, start: 100, skokow, swoje: 0, swojePkt: 0 }).replaceAll("\u00a0", " ");
const at = (iso: string) => Date.parse(iso) / 1000;
const shift = (od: string, to: string, naGodzine = 200) => ({ od: at(od), do: at(to), naGodzine });

describe("nagroda za przejęcie", () => {
  it("mówi, z czego się wzięła, z dobrą odmianą", () => {
    expect(prize(100, 0)).toBe("100 na start, nikt jeszcze nie dorzucił");
    expect(prize(125, 1)).toBe("100 na start + 1 nieudany skok po 25");
    expect(prize(175, 3)).toBe("100 na start + 3 nieudane skoki po 25");
    expect(prize(225, 5)).toBe("100 na start + 5 nieudanych skoków po 25");
    expect(prize(425, 13)).toBe("100 na start + 13 nieudanych skoków po 25");
    expect(prize(650, 22)).toBe("100 na start + 22 nieudane skoki po 25");
    expect(prize(2900, 112)).toBe("100 na start + 112 nieudanych skoków po 25");
  });

  it("nie podaje kwoty za skok, gdy skoki dorzucały po różne kwoty", () => {
    expect(prize(175, 2)).toBe("100 na start + 2 nieudane skoki");
  });

  it("sypie więcej monet za większą nagrodę, najwyżej 60", () => {
    expect([100, 225, 1000].map(rainCoins)).toEqual([20, 45, 60]);
  });
});

describe("godziny zarabiania w oknie po skoku", () => {
  // Styczeń: Warszawa to UTC+1.
  const today = shift("2027-01-10T15:00:00Z", "2027-01-10T19:00:00Z");
  const tomorrow = shift("2027-01-11T19:00:00Z", "2027-01-11T23:00:00Z", 150);

  it("świeci teraz: do której", () => {
    expect(earning([today, tomorrow], today.od)).toEqual({
      on: true,
      text: "Zarabia Ci 200 na godzinę, dziś do 20:00",
    });
  });

  it("jeszcze nie świeci: dziś od której do której", () => {
    const text = "Zarobi Ci 200 na godzinę, dziś od 16:00 do 20:00";
    expect(earning([today, tomorrow], today.od - 1)).toEqual({ on: false, text });
  });

  it("dziś już po: jutro, ze stawką jutra i końcem o 24:00", () => {
    const text = "Zarobi Ci 150 na godzinę, jutro od 20:00 do 24:00";
    expect(earning([today, tomorrow], today.do)).toEqual({ on: false, text });
  });

  it("czas letni i godzina bez zera z przodu", () => {
    const summer = shift("2027-07-10T06:00:00Z", "2027-07-10T10:00:00Z");
    expect(earning([summer], summer.od - 60).text).toBe("Zarobi Ci 200 na godzinę, dziś od 8:00 do 12:00");
  });

  it("koniec miesiąca: już nie zarabia", () => {
    expect(earning([today], today.do).text).toBe("W tym miesiącu już nie zarabia");
    expect(earning([], today.do).text).toBe("W tym miesiącu już nie zarabia");
  });
});

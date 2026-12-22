# Pomiary do planu „Szczytowanie miesiąca” (23.12.2026)

Zapis z datą, nie stan. Plan: `docs/plan_szczytowanie.md`.

## Kopiowanie skoku
54 prawdziwe skoki (3 graczy, 19 i 21.12) odtworzone plikiem symulacji 0.25.21.
- Te same ruchy wysłane drugi raz dają ten sam wynik: 54 z 54. Zmiana jednej klatki ruchu o 1 nie odejmuje nic, więc samo „czy identyczne” nie wystarcza.
- Dopisanie pustych klatek przed ruszeniem z belki zwykle psuje skok (około 33 punkty mniej), ale w 11–18 z 53 prób wynik był nie gorszy, najlepiej o 9 punktów wyższy. Porównanie musi więc wyrównać oba skoki do początku ruchu.
- Miara ruchu: suma różnic ruchu / suma ruchów, po wyrównaniu do początku ruchu ±40 klatek (0 = kopia, 1 = nic wspólnego). Miara przycisków: największa różnica klatki naciśnięcia lub puszczenia, po wyrównaniu do pierwszego naciśnięcia.
- **Reguła: kopia, gdy ruch < 0,10 i przyciski różnią się najwyżej o 2 klatki.**

| Próba | Uznane za kopię |
|---|---|
| dokładna kopia, także z dopisanymi 7 albo 60 klatkami | 53 z 53 |
| kopia z losową zmianą każdej klatki o ±1 | 34–35 z 53; z lepszych od oryginału przeszła 1 z 22 |
| kopia z losową zmianą ±2 | 22–24 z 53; z lepszych od oryginału przeszły 3 z 14 |
| dwa uczciwe skoki tego samego gracza, mysz | 0 z 216 (najbliższy ruch 0,39) |
| dwa uczciwe skoki różnych graczy, mysz | 0 z 243 (najbliższy ruch 0,73) |
| te same skoki przerobione na klawiaturę (stałe ±6) | 0 z 459; sam ruch dałby 1 fałszywy alarm, dlatego liczą się też przyciski |

Nie wiem: jak wyglądają prawdziwe skoki klawiaturą i na telefonie (w próbie nikt nie grał klawiaturą). Sprawdza to krok 2.

## Osłabianie wyniku
5339 skoków 9 graczy, 1–22.12. Każdy gracz oddaje 27 skoków dziennie i wybiera skocznię, na której ma największą szansę. Zakresy pochodzą z różnych sposobów liczenia trudności dnia. To przybliżenie: prawdziwi gracze będą wybierać inaczej i nie wszyscy skaczą co dzień.

| Osłabianie dziennie, wszędzie tak samo | Przejęć dziennie w 4. tygodniu | Skocznie bez zmiany od tygodnia | Skoki bez żadnej szansy |
|---|---|---|---|
| 0 | 0,3–1,0 | 73–92% | 38–57% |
| 1 punkt | 6–7 | 16–22% | 4–27% |
| 2 punkty | 10–15 | 1–14% | 0–13% |
| 3 punkty | 13–21 | 0–10% | 0–11% |
| 5 punktów | 19–31 | 0–3% | 0–9% |

Przy 2 punktach mamuty zamarzają, bo różnice między skokami są tam większe (najlepszy skok gracza jest lepszy od jego typowego o 11 punktów na małych, 12 na średnich i 17 na mamucich):

| Małe i średnie 2, mamucie | Mamucie bez zmiany od tygodnia | Przejęć na mamucią skocznię dziennie | Wszystkich przejęć dziennie |
|---|---|---|---|
| 2 | 30–41% | 0,12–0,18 | 10–14 |
| 3 | 19–26% | 0,18–0,25 | 10–15 |
| **4** | **10%** | **0,23–0,35** | **10–17** |
| 5 | 4–5% | 0,29–0,45 | 11–17 |

Przy wybranych liczbach właściciel trzyma skocznię zwykle 18–24 godziny. Osłabianie nie wyrównuje graczy: w 48 z 48 próbnych miesięcy wygrała ta sama osoba, z przewagą 32–45% nad drugą.

## Wiatr
- Losowanie gry daje 50% wiatru w plecy na jednej skoczni. Na 23 skocznie: średnio 12, od 6 do 18 (150 próbnych miesięcy).
- Zgodność kierunku na belce z kierunkiem w locie (4600 prób): przy 0–0,5 m/s 75%, 0,5–1 m/s 96%, 1–1,5 m/s 99%, od 1,5 m/s 99,9%.

- Wiatr rusza się w trakcie skoku (`src/sim/wind.ts`, zmiana co 1/7 sekundy). 54 prawdziwe skoki, po 18 na trzech skoczniach dnia: każdy skok zaczyna z tym samym wiatrem i ma identyczne zmiany przez pierwsze 5–9 sekund, potem przebieg trochę zależy od samego skoku. Średni wiatr w locie na jednej skoczni: od 2,1 do 3,1 m/s (own-16), od 3,5 do 3,6 (own-20), od -0,1 do 0,25 (own-34).
- 1380 próbnych wiatrów od 1 m/s: siła wzdłuż skoczni zwykle 1,3–4,3 m/s, zmiana w trakcie lotu zwykle 0,2–0,7 m/s, kierunek choć na chwilę odwraca się w 0,4% lotów.

## Koszt serwera
- Baza w grudniu (2–23.12, cały projekt): od 27 do 102 tys. odczytów dziennie, ponad darmowe 50 tys. dziennie razem 218 tys., czyli ok. 0,07 dolara. Zapisy 1–2 tys. dziennie przy darmowych 20 tys. Cena: 0,03 dolara za 100 tys. odczytów (cloud.google.com/firestore/pricing).
- Bezpiecznik, który odłącza płatności całego projektu, ma na serwerze próg **0,50 funta** (odczytane 23.12 z ustawień funkcji `bezpiecznik`). `lotnik/docs/serwer.md` mówi o 1 funcie.
- Mapa: stan miesiąca czytany najwyżej co 30 s, a dane 9 graczy co 2 minuty, razem ok. 9 tys. odczytów dziennie na każdą działającą kopię serwera. Najgorszy przypadek (4 kopie bez przerwy): 37 tys. dziennie, ok. 0,28 funta miesięcznie. Zwykły ruch: kilka tysięcy dziennie (szacunek).

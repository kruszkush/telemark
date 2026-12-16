# Plan: nowa strona Telemarka na żywo (16.12.2026)

Ustalenia wyglądu: `docs/zasady_strona_telemark.md`. Wzór: makieta `proto/strona-telemark/` (wersja 5 z wersją na telefon).

**Zmiana 16.12 wieczorem (Mateusz: bez Lotnika, plan przyjęty, wykonanie w tej samej rozmowie):** strona nie wczytuje `lotnik/nakladka.js` ani `data.json`; awatary (`avatars` z `data.json` licznika) wpisane do strony przy publikacji; prawa kolumna to same rekordy. Wszystko niżej o Lotniku (karta, spadające awatary, filtr postów od 21.09, kotwica `#fame`, zgodność z `lotnik/scripts/publikuj.sh` w części `nakladka.js?v=`) nieaktualne; zostaje `<span class="ver">` i tytuł „d2jsp X.Y” (wersja strony).

## Cel (co zobaczy gracz)
Pod adresem https://kruszkush.github.io/d2jsp-licznik/ zamiast licznika postów strona jak makieta: baner „Skocznie dnia” z ZAGRAJ, karty mistrzów i wyścigi, tabela pucharów, historia mistrzów, w prawej kolumnie rekordy wszystkich 23 skoczni (prawdziwe, z ▶) i karta Lotnika; spadające awatary Lotnika dalej działają. Na telefonie jedna kolumna jak w makiecie. Najpierw strona testowa (/test/), potem główna.

## Czego ten plan nie robi
- Kronika, ramka „Jak dołączyć”, najlepszy skok wczoraj (zapisane na później w zasadach).
- Nowa lista spadających awatarów Lotnika: zostaje stan z 12.12 (data.json licznika już się nie zmienia).
- Zmiany w kartach mistrzów, wyścigach i grze (rysuje je `d2jsp/strona.js` bez zmian w wyglądzie).
- Śnieg ze strony testowej, galeria sław, wszystko o postach i Piłeczce (hełm weterana, pula piłeczek) — znika z licznikiem.
- Osobny odczyt pełnej historii pucharów z `tm_puchary`: `slawa` z `/tm/tabele` (klucze zamkniętych okresów widocznych graczy, `serwer/telemark.js` linie 393–413) wystarcza na tabelę i historię. Skutek: puchar zbanowanego gracza nie pokazuje się w historii (jak dziś w galerii).

## Wzorzec
1. Sposób: rekordy skoczni już liczone przy zapisie skoku (spis sposobów W3, `serwer/telemark.js` linie 140–141 i 288–297, dokument `MODE_h<skocznia>`); serwer tylko czyta 23 dokumenty zamiast 3. Strona: jedno źródło danych (odczyt `/tm/tabele`, który i tak robi `strona.js`), strona rysuje się z niego, bez kopii logiki serwera. Źródło strony w repo telemark (szablon + skrypt rysujący), publikacja kopiuje gotową stronę do repo licznika (zamiast dzisiejszego wstrzykiwania `sed` w stronę licznika).
2. Moduły (tylko potrzebne):
   - serwer `lotnik/serwer/telemark.js` `records()`: dodatkowe pole `rekordy.wszystkie`: tylko rekordy, `{hill, nick, uid, m, day, gid}` dla każdej z 23 skoczni (brak rekordu = brak wpisu). Identyfikatory skoczni z symulacji (`HILL_GROUPS` z `src/d2jsp/server-entry.ts`). Nazwy, K i grupy serwer nie wysyła (uwaga krytyka: jedna lista).
   - `d2jsp/strona.js`: po każdym odczycie oddaje dane stronie (`window.tmStrona(j)`, tak jak dziś `window.drawFame`). Nic więcej.
   - `d2jsp/strona-glowna/szablon.html`: cała strona: CSS starej strony licznika i definicje SVG nart skopiowane raz (jak dziś wycina je `proto/strona-telemark/zbuduj.py`), CSS makiety z szerokością 1320 px wpisaną na stałe (w makiecie ustawiał ją skrypt przełączników) i bez `aside{top:46px}` od paska makiety; wczytanie `data.json` jako `D` z tym samym filtrem postów od 21.09 co stara strona (`docs/index.html` linie 326 i 638), bo z `D.posts` Lotnik wybiera 32 spadające awatary i łuki Magic Find; skrypty `strona.js`, `rysuj.js`, Lotnik. Zachowuje to, czego szuka publikacja Lotnika (`lotnik/scripts/publikuj.sh` linie 39–48 i 66–69): linię `<script type="module" src="lotnik/nakladka.js?v=N"></script>`, `<span class="ver">X.Y</span>` i tytuł kończący się „d2jsp X.Y”.
   - `d2jsp/strona-glowna/rysuj.js`: baner, tabela pucharów, historia, rekordy, legenda (z `makieta.js`, tylko prawdziwe dane). Baner i ZAGRAJ są od razu, bez danych z serwera (gdy serwer nie odpowie, gra dalej się otwiera); nazwy skoczni i licznik dochodzą z danymi. Po wczytaniu `data.json` rysuje jeszcze raz z ostatnim odczytem (awatary).
   - Lista 23 skoczni (nazwa, K, grupa): wpisywana do strony przy publikacji z kodu gry (`src/hills/own-hills*.ts`, `src/d2jsp/daily.ts`), jak w `zbuduj.py` makiety.
   - `scripts/d2jsp-publikuj.sh`: buduje grę, przed nadpisaniem czyta z obecnej strony `nakladka.js?v=` i wersję X.Y, kopiuje szablon jako `index.html` (test: pasek WERSJA TESTOWA i `../data.json`) z listą skoczni, `baner.png`, wpisuje wersje; gałąź „pierwsza publikacja prod” znika; Node z PATH (ścieżki `/e/Vibe coding` działają przez dowiązanie z `LINUX-SETUP.md`).
3. Objaw → moduł:
   | objaw | poprawiam |
   |---|---|
   | zły lub brakujący rekord skoczni, zły ▶ rekordu | serwer `records()` |
   | baner, tabela pucharów, historia, rekordy źle wyglądają lub źle liczą | `rysuj.js` / CSS w `szablon.html` |
   | karty mistrzów, wyścigi, okno gry | `strona.js` (bez zmian w tym planie) |
   | karta Lotnika, spadające awatary | `nakladka.js` Lotnika (bez zmian; potrzebuje `D.posts` z `data.json` i kotwicy `#fame`) |
   | zła wersja, brak paska testowego, stara strona po publikacji | `d2jsp-publikuj.sh` |
4. Sposób: znany dobry (W3) dla rekordów; strona z jednego szablonu i publikacja: znany, u nas nie próbowany (agent sposob, 16.12). Zastrzeżenie W3 („nie próbowane” przy wielu graczach naraz): krok 4 mierzy czas odczytu 23 dokumentów i liczy, ile skoczni ma rekord (prod liczony od zera od 15.11, agregat był od początku).
5. Furtki (plan-furtki): nie, bo to strona wyników bez nowej mechaniki gry; rzeczy „na później” są już zapisane w zasadach (kronika, „Jak dołączyć”).

## Kroki
0. Narzędzia na Linuksie (15 min + Mateusz): klon prywatnego repo `kruszkush/lotnik` do `~/Vibe coding/lotnik`, Google Cloud CLI (do wdrożenia serwera; na Linuksie go nie ma) i logowanie `gcloud auth login` — logowanie robi Mateusz. Sprawdzenie: `gcloud functions list` pokazuje `lotnik` i `lotnik-test`.
1. Strona w repo telemark (60–90 min): `szablon.html` + `rysuj.js` z makiety, podgląd lokalny z zapisanym odczytem 16.12 (jak makieta, bez paska przełączników). Rekordy: z `rekordy.wszystkie`, a dopóki serwer go nie wysyła, z `rekordy.skocznia` (3 dzisiejsze) i reszta z kreską. Sprawdzenie: zrzuty komputer 2560 i telefon 360/390/430 (Playwright z Brave) obok zrzutów makiety; podgląd z serwerem, który nie odpowiada: baner i ZAGRAJ są.
2. `strona.js` oddaje dane stronie (10 min). Sprawdzenie: `vitest run src/d2jsp`, `playwright test -c playwright.d2jsp.config.ts`, podgląd z kroku 1 na żywych danych z serwera testowego.
3. Publikacja na test (30 min): `d2jsp-publikuj.sh` z kopiowaniem całej strony i ścieżkami Linuksa; najpierw `SUCHO=1` i `git diff` w liczniku, potem `test`. Sprawdzenie: zrzuty strony testowej (komputer, telefon), otwarcie gry, ▶ w wyścigu, karta Lotnika i spadający awatar, ta sama lista 32 spadających awatarów co na obecnej stronie testowej (porównanie uid), brak błędów w konsoli; próba publikacji Lotnika na sucho (jego `podmien` znajduje swoją linię).
4. Serwer: rekordy 23 skoczni (30–45 min): `records()` + `rekordy.wszystkie`, test `node lotnik/test-telemark.mjs` (dopisany przypadek), wdrożenie `sh serwer/deploy.sh test`, odczyt `/tm/tabele` na teście ma 23 wpisy. Strona testowa pokazuje prawdziwe rekordy. Sprawdzenie: zrzut, ▶ rekordu otwiera skok, liczba skoczni z rekordem. Zastrzeżenie W3 (zapis wielu graczy naraz) tym krokiem nie jest sprawdzone.
5. Na żywo (15 min): Mateusz wkleja `sh serwer/deploy.sh prod` (strażnik blokuje to mnie), potem `sh scripts/d2jsp-publikuj.sh prod`. Sprawdzenie: `/tm/tabele` na prod, zrzuty strony głównej, gra, Lotnik.

Razem około 3–4 godzin pracy plus czas Mateusza na logowanie i ocenę.

## Wczesny pokaz
Pierwszy pokaz po kroku 3: Mateusz ocenia stronę testową na komputerze i na swoim telefonie; jeszcze zepsute: 20 z 23 rekordów to kreski (serwer w kroku 4).

## Odrzucone drogi i ryzyka
- Ręczna przeróbka `docs/index.html` licznika (jak dotąd sed-em): dwa źródła strony (test i główna) rozjeżdżają się; odrzucone na rzecz jednego szablonu w repo telemark.
- Drugi odczyt `/tm/tabele` przez skrypt strony: dwa zapytania i dwa liczniki odświeżania; zamiast tego `strona.js` oddaje swój odczyt.
- Ryzyko: Lotnik zależy od `D.posts` (`nakladka.js` readData, buildPool) — bez wczytania `data.json` spadające awatary znikną. Krok 3 sprawdza spadający awatar.
- Ryzyko: Google Cloud CLI wymaga instalacji spoza menedżera pakietów albo repozytorium Google w apt (zmiana systemu) — pytam Mateusza przed instalacją. Bez niego krok 4 i 5 stoją; kroki 1–3 idą dalej.
- Ryzyko: stary CSS licznika ma reguły telefonu (`aside{order:-1}`) — nadpisane jak w makiecie.

## Krytyk
Krytyk: tak (4 pliki kodu w dwóch repo i serwer). Runda 1 (plan-critic, 16.12): przyjęte wszystkie uwagi, sprawdzone w kodzie: filtr postów dla Lotnika (`docs/index.html` 638), wejście do gry bez danych, zgodność z publikacją Lotnika (`lotnik/scripts/publikuj.sh`), wersja strony, jedna lista skoczni, awatary po `data.json`, szerokość 1320, definicje SVG, uczciwe zastrzeżenie W3; ścieżki `/e/` działają przez dowiązanie. Runda 2: nie, bo nic nie odrzuciłem i nic krytycznego nie zostało.

## Rozliczenie
(na koniec wykonania)

### Wykonanie 16.12 wieczorem
| próg | wynik | kto zdecydował o zmianie |
|---|---|---|
| strona jak makieta na komputerze i telefonie | zrzuty strony głównej na żywych danych: 1920 px i 390 px zgodne z makietą, bez przewijania w bok | — |
| rekordy 23 skoczni z ▶ | prod: 22 z 23 skoczni ma rekord (Mroźna jeszcze bez), 22 ▶ na stronie | — |
| Lotnik | usunięty ze strony | Mateusz („niech ich nie będzie”) |
Uwagi krytyka: filtr postów dla Lotnika i zgodność z publikacją Lotnika — nie do oceny (Lotnik usunięty); ZAGRAJ bez danych — sprawdziła się (strona testowa bez hasła pokazała baner i ZAGRAJ z napisem o haśle); jedna lista skoczni, definicje SVG, szerokość 1320 — sprawdziły się (wpisane od razu, zrzuty zgodne). Nie sprawdzone: klik ▶ rekordu w grze.

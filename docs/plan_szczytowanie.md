# Plan: Szczytowanie miesiąca, prawdziwa gra

Ustalenia (nie planuję ich od nowa): `docs/zasady_walka_o_skocznie.md`. Wzór wyglądu: `proto/walka-o-skocznie/index.html`. Liczby i próby: `docs/plan_szczytowanie_pomiary.md`. Plan z 23.12.2026, bez kodu.

## Termin
- **Start dzisiaj, 23.12.2026**, od razu gdy gra jest gotowa (Mateusz 23.12: „chcę mieć to od dzisiaj”; zastąpione: start 1 stycznia). Pierwszy sezon to jeden okres od chwili startu do końca 31 stycznia 2027. Od 1 lutego sezon to zwykły miesiąc.
- Dziś powstaje **wydanie A**: pełna uczciwa gra (mapa, skoki, przejęcia, punkty, tabela na żywo, telefon). Około 4–5 godzin mojej pracy; każda runda poprawek po ocenie Mateusza 20–40 minut.
- (zastąpione 23.12: Mateusz „Wszystko jest dzisiaj robione”, wydania A, B i C powstają tego samego dnia, start sezonu po całości) Nie zdąży dziś cała strona z makiety. **Wydanie B** (reszta układu) w następnych dniach, 1–2 godziny. **Wydanie C** (koniec sezonu, nagroda) przed 31 stycznia, 1–1,5 godziny.
- Kolejność dziś: strona testowa, ocena Mateusza, prawdziwy serwer (wkleja Mateusz), próba na nim, jedno polecenie startu. Nie rusza, dopóki próba (krok 11) nie przejdzie bez błędu; wtedy start przesuwa się o tyle, ile trwa poprawka, a koniec sezonu zostaje.
- Gdy zabraknie czasu, do B przechodzą kolejno: pasek „Na żywo”, „Twoje skoki dziś”, skok gościa z mapy.
- Nie wiem: ile rund poprawek będzie po ocenie i jak zachowa się okno po skoku na prawdziwym telefonie.

## Cel (co zobaczy gracz)
**Wydanie A.** Pod banerem Skoczni dnia, na całą szerokość nad obiema kolumnami, jest nocna mapa z 23 skoczniami i flagami właścicieli, obok tabela z napisem „Szczyt stycznia, gramy do 31 stycznia” i rosnącymi punktami i 30 kwadracikami, pasek „Na żywo”, a pod mapą cztery krótkie zdania zasad (100 punktów na godzinę, słabnięcie o północy, osobne 30 skoków, koniec sezonu). Klik w skocznię otwiera kartę, „Skacz” otwiera prawdziwy skok, po nim okno „Skocznia jest Twoja!” albo „Zabrakło 1,8 punktu” z tabelą skoczni, „Jeszcze raz” i „Wróć na mapę”. Reszta strony, też rekordy po prawej, zostaje jak dziś.
**Wydanie B.** Jeden rząd z czterema liderami, tabele miesiąca i roku w grze, ciekawostki, nowy dół strony, podświetlanie skoczni z paska i tabeli, lista skoczni na telefonie.
**Wydanie C.** Szczyt stycznia w tabeli pucharów i historii, strzałka do poprzedniego miesiąca, oglądanie skoków z zamkniętego miesiąca. Pusta mapa i nowe wiatry 1 lutego działają już w A.

## Czego ten plan nie robi
- Nie zmienia zasad, limitów, tabel ani wyglądu Skoczni dnia. Fizyka skoku bez zmian.
- Żadnych nagród tygodniowych, premii za serie, drużyn, powiadomień ani czatu.
- Żadnego zabezpieczenia przed programem, który sam szuka idealnego skoku (kod gry jest publiczny; tak samo jest dziś w Skoczniach dnia).

## Rozstrzygnięcia
Mateusz zobaczył je 23.12 i kazał budować od razu. Wprost wypowiedział się o starcie, sezonie, banach i wietrze; do reszty nie miał uwag.
1. **Kopiowanie: blokada tylko prawie dokładnych kopii.** Gdy skok ma wejść na 1. miejsce, serwer porównuje go ze wszystkimi skokami tego gracza na tej skoczni w tym miesiącu i z najlepszymi skokami pozostałych. Kopia, gdy ruch różni się o mniej niż 0,10 i przyciski najwyżej o 2 klatki, po wyrównaniu do początku ruchu. W próbie: wszystkie dokładne kopie złapane, 0 fałszywych alarmów na 459 uczciwych parach. Kopia zużywa skok, nie zdobywa skoczni, nie wchodzi do tabeli, ale zostaje zapisana z ruchami i znacznikiem „kopia”, więc pomyłkę da się cofnąć; gracz widzi „Ten skok powtarza wcześniejszy, więc się nie liczy”. Skoki tylko podobne (ruch poniżej 0,30) liczą się normalnie, a dziennik je zapisuje.
2. **Oglądanie: dopiero po końcu miesiąca**, wszystkie skoki naraz od 1. dnia następnego. Wcześniej ▶ byłby gotowym przepisem na skok. Dotyczy też rekordu skoczni pobitego na mapie: ▶ jest przy nim szary z datą odblokowania.
3. **Osłabianie o północy: 2 punkty na małych i średnich skoczniach, 4 na mamucich.** Przy 2 wszędzie stoi 30–41% mamutów. Przy tych liczbach jest 10–17 przejęć dziennie.
4. **Gość** widzi wszystko. „Skacz” otwiera grę z logowaniem i nazwą wybranej skoczni; po zalogowaniu od razu ta skocznia. Bez konta albo przed weryfikacją: skok na próbę z napisem „próba, inny wiatr”, bez zapisu.
5. **Północ i koniec miesiąca.** Skok należy do dnia, w którym gracz wyszedł na belkę (limit 30 i osłabianie). Przejęcie działa od chwili, w której wynik dotarł na serwer. Skok, który dotarł po końcu miesiąca, nie przejmuje skoczni, nie wchodzi do jej tabeli i nie przechodzi na nowy miesiąc. Dwie osoby naraz: pierwszy zapisany ma skocznię, drugi musi mieć więcej; przy równych punktach zostaje właściciel.
6. **Początek sezonu:** wszystkie skocznie niczyje, bez flagi i koloru. W pierwszym sezonie punkty lecą od 12:00 w dniu startu, a po starcie po południu od razu (Mateusz 23.12; zastąpione: od razu od startu). Od 1 lutego sezon zaczyna się o północy, więc zajmować można od północy, ale zarabianie rusza o 12:00: inaczej jedna osoba bierze w nocy 23 skocznie i zarabia do rana. Każde przejęcie wymaga więcej niż 0 punktów.
7. **Wiatr: co sezon od 6 do 9 z 23 skoczni w plecy, reszta pod narty** (Mateusz 23.12: „trochę mniejszością”, „nie dosłownie, tylko istnieje wariacja”; zastąpione: zawsze 8). W każdej wielkości losuje się 2 albo 3 skocznie w plecy, potem które to i jak mocno wieje. Zwykłe losowanie dawało od 6 do 18. Co najmniej 1 m/s wzdłuż skoczni, żeby kierunek na karcie był prawdziwy. W trakcie skoku wiatr rusza się tak jak dziś w grze (pomiary: sekcja Wiatr).
8. **Awaria.** Do doby: zarobek liczy się dalej z godzin przejęć, sezon i nagroda zostają. Dłuższa albo z utratą skoków: decyduje Mateusz.
9. **Bany te same co w Skoczniach dnia** (Mateusz 23.12). To samo konto i ten sam warunek `canJump`: zbanowany nie odda skoku na mapie, nie ma go w tabelach, pasku ani na karcie. Ban w trakcie sezonu: polecenie „przelicz miesiąc bez konta X” oddaje jego skocznie.

## Wzorzec
1. Sposób: znany, u nas nie próbowany (agent sposob 23.12; źródła podał z pamięci, niesprawdzone). Punkty z posiadania liczone przy odczycie (jak w grach „idle”), słabnący wynik jako stała liczba (forward decay), porównanie ruchów z nagraniami (jak Circleguard do osu!). Podstawa: W1 (bilet i odtworzenie skoku). Wiersze w spisie: W-posiadanie, W-slabnie, W-kopia, W-podzial.2. Moduły:
   - `lotnik/serwer/telemark-mapa.js` (nowy): zasady jako czyste funkcje (siła, przejęcie, punkty z sekund, kopia, granice miesiąca, przeliczenie miesiąca ze skoków) i trasy `/tm/mapa`, `/tm/mapa-start`, `/tm/mapa-end`.
   - `lotnik/serwer/telemark.js`: ze środka `end` wydzielone `sprawdzSkok` (bilet, odtworzenie, czas) i dopisanie rekordu; `skok` zna skoki z mapy i ich blokadę; `records` podaje datę odblokowania ▶.
   - `src/d2jsp/server-entry.ts`: eksport wiatru na belce z ziarna. Wersja 0.25.21 bez zmian.
   - `src/d2jsp/map-jump.tsx` (nowy) + `api.ts`, `d2jsp-app.tsx`: wejście `?mapa=own-23`, logowanie, skok, okno po skoku. Skok w kolejce pamięta swoją trasę (brak = `/tm/end`), inaczej skok z mapy po zerwanym internecie przepada, gdy gracz otworzy Skocznie dnia.
   - `d2jsp/strona-glowna/`: `mapa.js` i `skocznie.json` (z makiety), `szczyt.js`, `szczyt.css` (nowe: karta, tabela, pasek, liczniki), `rysuj.js` (szare ▶), `szablon.html`, `scripts/d2jsp-strona.py`; `d2jsp/strona.js` otwiera okno i dosyła zaległe skoki.
3. Objaw → moduł: zły właściciel, punkty, limit, północ, kopia → `telemark-mapa.js`; inny wynik niż w grze → `sprawdzSkok`; logowanie, okno po skoku, zgubiony skok → `map-jump.tsx` i `api.ts`; zły rysunek gór → `mapa.js`; karta, tabela, pasek → `szczyt.js`; cokolwiek w Skoczniach dnia → `telemark.js`.

## Dane (osobne zbiory, przyrostek `_test` na teście)
- Sezon ma w danych własny początek i koniec, a „miesiąc” niżej znaczy sezon. Pierwszy to `m2027-01`: od chwili polecenia startu 23.12.2026 do końca 31.01.2027, jeden wiatr i jedna tabela przez cały czas. Numer dnia liczy się od pierwszego dnia sezonu.
- `tm_mapa/{m2027-01}`, dokument miesiąca:
  - zakładany raz: `zasady` (od, do, zarabia od, osłabianie wg wielkości, 100 na godzinę, limit 30, lista skoczni), `ziarna` wiatru, wersja gry. Wzory biorą liczby stąd, więc zmiana od nowego miesiąca nie rusza starego;
  - zmieniany przy skoku na 1. miejsce: właściciel każdej skoczni (konto, punkty, metry, numer skoku, dzień, siła, od kiedy), sekundy posiadania na gracza i skocznię, numer zmiany, ostatnie 30 przejęć; przy pierwszym skoku gracza w miesiącu: jego kolor (pierwszy wolny z listy 24, na cały miesiąc).
- `tm_mapa/{miesiąc}/gracze/{konto}`: skoki dziś, a na każdej skoczni najlepszy skok (wg siły), skoki dziś i łącznie.
- `tm_mapa/{miesiąc}/skoki_{skocznia}/{numer skoku}`: jak `tm_skoki`, z godziną przyjęcia, numerem przejęcia i poprzednim właścicielem. Źródło prawdy: z niego da się odtworzyć miesiąc.
- Numer skoku ma w sobie miesiąc i skocznię (`2701` + `23` + 10 losowych znaków, razem 16; `own-3` to `03`), więc ▶ znajdzie go bez zmian w adresach.
- Siła = punkty + osłabianie × numer dnia sezonu, w dziesiątych punktu jak reszta bazy. Porównuje się tylko siły, więc nic nie liczy się co noc i nikt nie traci skoczni od samego upływu czasu. Na ekranie punkty po odjęciu, najmniej 0.
- Punkty gracza = sekundy posiadania / 36, liczone przy odczycie, ucięte na końcu miesiąca.
- Przejęcie to jedna transakcja: stary i nowy właściciel, wyrok o kopii i zapis „koniec” razem; czas przejęcia z serwera, nie wcześniejszy niż poprzednie. Powtórzona wysyłka pomija własny numer skoku.
- Wiatr: ziarno z sekretu, nazwy serwera (test albo prawdziwy), miesiąca, skoczni i numeru próby; pierwsza próba z przydzielonym kierunkiem. Przeglądarka dostaje prędkość i kierunek, ziarno dopiero z biletem.
- Szczyty (wydanie C): klucz `s2027-01` w tym samym zbiorze pucharów i w `slawa`; nowa strona zna ten klucz, a wchodzi przed pierwszym szczytem (zastąpione 23.12: osobny zbiór i pole).

## Świeżość i koszt
Jeden wspólny odczyt dla wszystkich: serwer trzyma w pamięci stan miesiąca 30 s, a dane graczy 2 minuty; świeżo czyta tylko przy starcie i końcu skoku. `/tm/mapa-end` oddaje nowy stan od razu, a strona odrzuca stan ze starszym numerem zmiany, więc po zdobyciu nie wraca stara flaga. Własny wynik i liczbę skoków strona trzyma z odpowiedzi po skoku, dopóki serwer nie poda co najmniej tylu skoków. Strona pyta co 60 s i tylko przy widocznej karcie; punkty między pytaniami liczy sama. Najgorszy przypadek ok. 0,28 funta miesięcznie, niezależnie od liczby otwartych stron. Bezpiecznik wyłącza cały projekt (obie gry i konta) przy 0,50 funta, dlatego zużycie sprawdzam 24 i 27 grudnia oraz 2 stycznia.

## Okno po skoku: wszystkie stany
| Sytuacja | Co widzi gracz |
|---|---|
| wynik jeszcze leci albo brak sieci | punkty i „Zapisuję skok…”, potem „Brak połączenia, wyślę ponownie”; można wrócić na mapę |
| zdobyta albo poprawiona własna | „Skocznia jest Twoja!” albo „Poprawiony wynik” i tabela |
| za mało punktów, upadek | „Zabrakło 1,8 punktu” i tabela |
| ktoś przebił w czasie lotu | to samo, z nowym właścicielem |
| kopia | „Ten skok powtarza wcześniejszy, więc się nie liczy” |
| po końcu miesiąca, bilet starszy niż 10 minut | „Miesiąc już się skończył” albo „Skok trwał za długo”, nie liczy się |
| koniec 30 skoków | „Jeszcze raz” znika, zostaje „Wróć na mapę” |

## Kroki, wydanie A
0. (10 min) Skrypty na Linuksa: `scripts/d2jsp-sim-do-lotnika.sh`, `lotnik/out/tm-smoke.mjs`. Sprawdzenie: przechodzą bez zmian w grze.
1. (20 min) Zasady mapy i testy: pobicie, równy wynik, poprawa własnego, 0 punktów, północ, koniec miesiąca, pierwszy sezon przez przełom roku (23.12–31.01) i luty po nim, start zarabiania (od razu i od 12:00), pusta skocznia, wiatr w plecy na 6–9 skoczniach przez 120 miesięcy, miesiąc odtworzony ze skoków równy zapisowi, polecenie „przelicz miesiąc” (bez konta X albo z uznaniem skoku wziętego błędnie za kopię; samo też stosuje regułę kopii).
2. (10 min + czekanie) Reguła kopii na co najmniej 300 publicznych skokach, osobno pary tego samego gracza i wiatru, osobno skoki oddane klawiaturą i palcem (palec: z bazy po polu urządzenia; gdy ich brak, po kilkanaście oddanych na teście). Próg: 0 fałszywych alarmów, wszystkie dokładne kopie złapane.
3. (10 min) Wydzielenie `sprawdzSkok`. Sprawdzenie: `node test-telemark.mjs`, `tm-smoke` jak przed zmianą.
4. (45 min) Trasy mapy, blokada ▶, wspólny rekord, bramka startu (sezon rusza jednym poleceniem administratora, bez drugiego wklejania serwera), zbanowane konto dostaje odmowę. Testy na bazie udawanej w pamięci z ustawianym zegarem: dwa pierwsze odczyty naraz, dwie wysyłki tego samego skoku naraz, bilet mapy odrzucony w Skoczniach dnia i odwrotnie.
5. (20 min) Serwer testowy na żywo: dwa konta kończą skok na tej samej skoczni naraz, kopia odrzucona, 31. skok odmówiony, przeliczenie bez konta X; tabele Skoczni dnia przed i po identyczne (poza wspólnym rekordem skoczni).
6. (25 min) Gra: najpierw puste okno z dwoma przyciskami po prawdziwym skoku, myszą i palcem, z „Jeszcze raz” (największe ryzyko); potem `?mapa=`, logowanie, gość, wysyłka. Próba: zerwana sieć, zamknięte okno, otwarte Skocznie dnia, skok dochodzi.
7. (20 min) Strona: mapa z prawdziwymi danymi, karta z „Skacz”, powrót na mapę. **Pierwszy pokaz.**
8. (20 min) Okno po skoku według makiety ze stanami z tabeli, komputer i telefon.
9. (30 min) Tabela z licznikami, kwadraciki, pasek, „Twoje skoki dziś”, zasady pod mapą, widok przed startem i przed 12:00, teksty pustej skoczni, szare ▶, serwer bez mapy (sekcja się chowa).
10. (20 min) Zrzuty obok makiety (komputer 2560 i 1920, telefon 390), przejście całej drogi jak gracz, agent `przeglad`. Pokaz całości.
11. (20 min + Mateusz, dziś po jego ocenie) Mateusz wkleja serwer, potem publikuję stronę. Ukryty miesiąc próbny o osobnej nazwie, tylko dla konta Mateusza, bez zapisu do wspólnych rekordów i z limitem 3 skoków: zdobycie pustej skoczni, powtórzona wysyłka, odmowa 4. skoku. Odebranie skoczni drugiej osobie sprawdza tylko krok 5, na teście. Innym graczom skok odmówiony, Skocznie dnia działają. Potem Mateusz wkleja polecenie startu i sezon rusza.
12. (10 min, dziś po starcie) Odczyt po pierwszych skokach: właściciele, rosnące punkty, brak wpisów mapy w Skoczniach dnia.

Pierwszy pokaz po kroku 7: Mateusz ocenia, czy klik w skocznię, skok i przejęcie są zrozumiałe i wciągają; jeszcze zepsute: okno po skoku to zwykły napis, brak paska, telefon niesprawdzony.

## Kroki, wydanie B i C
- B1 rząd liderów i układ góry; B2 zakładki Miesiąc i Rok w grze; B3 dół strony (puchary, historia, „Za co są puchary”, rekordy rozwijane); B4 ciekawostki, podświetlanie, lista skoczni na telefonie. Każdy krok: zrzut obok makiety i pokaz.
- C1 zamrożenie tabeli po końcu miesiąca (15 min zapasu, jak puchary dziś) i test z zegarem; C2 szczyt w pucharach, historii i legendzie; C3 strzałka do poprzednich miesięcy; C4 ▶ skoków z zamkniętego miesiąca. Do 29.01 na teście, 30.01 na prawdziwej stronie.

## Odrzucone drogi, ryzyka, furtki, krytyka
W osobnym pliku: `docs/plan_szczytowanie_krytyka.md`.

## Karty umiejętności
Nie dotyczy, bo Telemark nie ma umiejętności postaci.

## Rozliczenie
(w trakcie; stan 23.12.2026)
- Kroki 0–5 zrobione: lotnik `0ee2f5b`, telemark `f62a409`, serwer testowy wdrożony, wszystkie testy zielone. Reguła kopii na 3423 prawdziwych skokach 9 graczy (632 z telefonu), ok. 138 tys. par: 0 fałszywych alarmów, wszystkie dokładne kopie złapane.
- Krok 6 zrobiony (`1254c6b`): okno po skoku działa myszą i palcem, zerwana sieć i zamknięte okno nie gubią skoku.
- Kroki 7–9 zrobione razem (`15742f5`), na stronie testowej 24.2-test. Ponad plan A: podświetlanie skoczni z paska i z tabeli (było w B). Przed startem sezonu sekcja jest schowana, a nie zapowiadana.
- Wydania B i C zrobione tego samego dnia (lotnik `e64835f`, telemark `92795f3` i `099bbf5`), na stronie testowej 24.4-test. Szczyt przyznaje się sam 15 minut po końcu miesiąca, raz.
- Inaczej niż makieta: przy poprzednim miesiącu także mapa i karty pokazują jego koniec, z ▶ przy skokach; dni w grze „2/5”, bo „z” wygląda w czcionce gry jak 2; nick w tabeli gry otwiera skoki gracza; strona zawsze ciemna (Mateusz).
- Wypadło ze strony razem z kartami mistrzów: podium poprzedniego tygodnia, miesiąca i roku, ▶ „najlepszy skok” i zapowiedź płonących nart w legendzie. Zwycięzcy są w Historii mistrzów.
- Ban w trakcie sezonu: do polecenia `przelicz` skocznia zbanowanego stoi jako „konto zablokowane”.
- Po 1.02.2027 nie cofać strony do wersji sprzed `92795f3`: stara nie zna klucza `s2027-01` i zgubi historię z rekordami.
- Próby prawdziwych skoków 23.12 po całości: mysz, palec, gość, zerwana sieć, strona na komputerze i telefonie przeszły.
- Krok 11 zrobiony 23.12: serwer `a2933e2`, strona 16.3 (telemark `43b5964`), próba Mateusza (3 skoki) bez błędu, sezon `m2027-01` ruszył o 2:02, punkty od 12:00. Krok 12: mapa na żywo sprawdzona, pierwsze skoki graczy jeszcze nie.

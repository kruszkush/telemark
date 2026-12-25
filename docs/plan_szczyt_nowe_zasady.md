# Plan: nowe zasady punktów w „Szczytowaniu miesiąca”

Plan z 24.12.2026, przyjęty przez Mateusza tego samego dnia. Wykonany 24.12: kroki 1–9, serwer i strona na żywo, sezon wyzerowany ze startem o 20:00, przesuniętym tego samego dnia na 25.12 o 12:00 (zmiana Mateusza: wejście od razu, tylko skoki od 20:00; miesiąc próbny na jego koncie pominięty). Zostały odczyty po starcie i balans, `STAN.md`. Zasady (nie planuję ich od nowa): `docs/zasady_walka_o_skocznie.md`, „Nowe zasady punktów”. Wzór wyglądu: `proto/szczyt-nowe-zasady/`. Poprzedni plan tej gry: `docs/plan_szczytowanie.md`.

## Cel (co zobaczy gracz)
Prawdziwa gra działa i wygląda jak przyjęta makieta. Skocznia świeci przez swoje 4 godziny i wtedy daje właścicielowi 200 punktów na godzinę (zastąpione 25.12: od 26.12 100), w nocy nie świeci żadna. Przy każdej zajętej skoczni leży stosik monet: nagroda dla tego, kto ją przejmie. Nieudany skok dorzuca 25 i widać, jak monety spadają. Kto skacze o północy, nie zarabia, gdy inni śpią.

Skarga Mateusza: „chodzi o naliczanie punktów podczas gdy ludzie śpią, że ktoś skacze w pół o północy i wtedy wszyscy już śpią i mu nabija punkty”.

## Czego ten plan nie robi
- Nie zmienia fizyki, wiatru, limitu 30 skoków, blokady kopii, Skoczni dnia ani pucharów.
- Nie ogranicza nieudanych skoków jednego gracza (Mateusz odrzucił limit).
- Nie utrzymuje starych zasad obok nowych: stary sezon po wgraniu serwera jest tylko schowany, a potem zastąpiony.
- Bez historii nagród, powiadomień i osobnych pucharów za nagrody.

## Rozstrzygnięcia pytań otwartych
Pierwsze sześć zmienia grę; Mateusz przyjął je razem z planem 24.12. Czwarte (własna skocznia) było dla niego niejasne („nie wiem, o co chodzi”): wyjaśnione, zostaje jak w makiecie, chyba że powie inaczej.

| Pytanie | Rozstrzygnięcie | Dlaczego |
|---|---|---|
| Jak wyzerować tabelę w środku sezonu | Start od nowa: zero punktów, wszystkie skocznie niczyje, każdy dostaje świeże 30 skoków. Wiatr zostaje ten sam, koniec nadal 31.01. | 24.12 o 14:00 sześciu z siedmiu graczy miało już wykorzystane 30 skoków; bez świeżych nie mogliby grać na pustej mapie. Zostawienie właścicieli oddałoby osk4rr 11 skoczni zajętych w większości po północy. |
| Kiedy | O 20:00 w dniu, w którym wszystko jest gotowe, bez zapowiedzi dzień wcześniej (Mateusz 24.12: „nie będziemy czekać”, „mogłoby wystartować o 20:00”). Gotowe dopiero po 19:15: następnego dnia o 20:00. Tuż przed zerowaniem pytam o zgodę. | O północy zaczynałby ten, kto nie śpi. O 20:00 od razu świecą skocznie z pory 20–24. |
| Czy niczyja skocznia daje 100 | Nie. Pierwsze zajęcie jest bez nagrody, stosik 100 pojawia się od razu po nim. | Niczyją zajmuje dowolny skok. 1 lutego o północy jedna osoba wzięłaby 23 × 100 = 2300 punktów w kwadrans, czyli to, na co była skarga. |
| Czy nieudana poprawka własnej skoczni dokłada 25 (zastąpione 25.12: dokłada, a udana bierze nagrodę) | Nie. | Właściciel nie próbuje niczego przejąć, a dokładałby do nagrody dla rywala. Tak jest też w makiecie. |
| 1 lutego skocznie zarabiały dopiero od 12:00 (Mateusz 23.12) | Od 1 lutego zwykłe godziny, pierwsze od 8:00. | Powodem było zarabianie w nocy, a tego już nie ma. Inaczej skocznie z pory 8–12 traciłyby pierwszy dzień. |
| Ban w środku miesiąca | Przeliczenie działa, jakby zbanowany nie skakał: znikają też jego dorzucone monety. Kto uczciwie zgarnął 400, z czego 200 dorzucił ktoś później zbanowany, ma po przeliczeniu 200 mniej. | Inaczej dałoby się dorzucać drugim kontem na rzecz pierwszego. |
| Upadek, zero punktów | Dokłada 25 jak każdy nieudany. | Mateusz: nieudany to każdy, który nie dał pierwszego miejsca. |
| Kopia skoku, skok po końcu sezonu, skok zaczęty przed zerowaniem | Nie dokładają. Kopię serwer rozpoznaje jak dziś tylko wtedy, gdy pobiłaby właściciela; słabsza powtórka liczy się jak zwykły nieudany skok. | Te skoki w ogóle się nie liczą. Po zerowaniu gracz widzi „Ruszyły nowe zasady, ten skok się nie liczy”. |
| Skok porzucony w locie | Nie dokłada. | Serwer nie dostaje wyniku. Skok z limitu i tak przepada, jak dziś. |
| Skok na niczyją skocznię za 0 punktów | Nie dokłada. | Nie ma jeszcze nagrody. |
| Podział na 4 pory | W każdej wielkości najmniejsza z największą, druga z przedostatnią itd. Pory mają 6, 6, 6 i 5 skoczni: po 2 średnie i 2 mamucie, małe 2, 2, 2 i 1. | Suma punktów K w porach: 900, 900, 890, 805 (podział z makiety: 845, 925, 985, 740). Pora i tak wędruje, więc po 4 dniach każda skocznia świeciła w każdej. |
| Ostatni dzień miesiąca | Gdy skocznia nie ma już godzin przed końcem miesiąca, zegar pokazuje „w tym miesiącu już nie zarabia”. | Zegar do 1 lutego obiecywałby punkty, których nikt nie dostanie. |
| Zmiana czasu | Godziny liczone wstecz od najbliższej polskiej północy (8:00 to 16 godzin przed nią). | Czas zmienia się w nocy, więc od 8:00 do północy zawsze jest 16 godzin. Próba: 26–30.03 i 29.10–2.11.2027 dobre. |
| Północ | Skok liczy się z chwili, w której dotarł na serwer (siła, przejęcie, „Dziś”). Do limitu 30 należy do dnia wyjścia na belkę, jak dziś. | Jedna chwila na wszystko. Skok można dosłać najwyżej 10 minut po wyjściu na belkę, więc słabnięcie nic nie zmienia. |
| Przejęcie w trakcie świecenia | Poprzedni ma punkty do tej chwili, nowy od niej do końca godzin. | Jak dziś z godzinami posiadania. |
| Dwa skoki w tej samej chwili | Serwer ustawia je w kolejkę. Pierwszy lepszy bierze skocznię i nagrodę. Drugi, jeśli nie jest jeszcze lepszy, dokłada 25 do nowego stosika. | Zapis jest jedną transakcją, jak dziś. |
| Strona otwarta w starej wersji | Mapa na niej znika do odświeżenia strony, a otwarte stare okno gry przy „Jeszcze raz” pokazuje „Ruszyły nowe zasady, odśwież stronę” i nie zużywa skoku. Skocznie dnia działają. | Stara strona naliczałaby 200 na godzinę przez całą dobę i co minutę się cofała. |

## Wzorzec
1. **Sposób:** punkty liczone przy odczycie z chwil przejęć (spis W-posiadanie, na prawdziwym serwerze od 23.12), wynik jako stała liczba (W-slabnie). Nowe: posiadanie przycinane do godzin, pula nagrody dopisywana w tej samej transakcji co skok. Linia „Sposób: …” z werdyktem agenta niżej.
2. **Słabnięcie skokami po 0,1** (trop „z chwili skoku” poprawiony): siła = punkty + liczba pełnych kroków od startu sezonu do chwili skoku; krok to 72 minuty, na mamucich 36. Wszystkie wyniki na skoczni spadają o 0,1 w tej samej chwili. Pierwsze 0,1 schodzi więc od 0 do 72 minut po skoku, a po 24 godzinach jest dokładnie 2 (albo 4). Liczenie ułamkami od sekundy skoku odrzucam: przy wyniku 133,95 okno pokazywałoby „do pobicia 134,0”, a 134,0 by wystarczało.
3. **Stawki z datą:** `stawki: [{od, naGodzine, start, dorzut, okna: [8, 12, 16, 20], dlugosc: 4}]` w zasadach sezonu. Godziny świecenia też są w tym wpisie, nie w kodzie, żeby ich zmiana nie ruszała minionych dni (świecenie kończy się najpóźniej o północy). Zarobek i dorzut biorą stawkę z chwili, w której powstały; nową wpisuje polecenie administratora, zawsze od najbliższej północy. Zdobyte punkty są w bazie jako punkty, nie sekundy.
4. **Kolejność:** każdy oceniony skok, też kopia, dostaje numer kolejny sezonu. Odtwarzanie sortuje po numerze, nie po zegarze, bo teraz liczy się też, czy nieudany skok był przed przejęciem, czy po nim, a serwer działa w kilku kopiach.
5. **Jedna funkcja punktów gracza** (zakończone posiadania + trwające + nagrody) dla tabeli i dla pucharu miesiąca; lista graczy z `zar`, `nagrody` i `wl`, bo można mieć same nagrody.
6. **Moduły:**
   - `lotnik/serwer/telemark-mapa-zasady.js`: czyste zasady (pory, godziny, stawki, siła, pula, zastosuj, przelicz, punkty dziś).
   - `lotnik/serwer/telemark-mapa.js`: trasy, zapis, widok, polecenia administratora. `scripts/mapa-admin.mjs`: `od-nowa`, `stawka`, `nagrody`.
   - `d2jsp/strona-glowna/mapa.js`: wersja z makiety (reflektory, wyższa mapa, nowe miejsca skoczni).
   - `d2jsp/strona-glowna/zarobek.js` (nowy): zegar skoczni, biegnące liczniki, stosik monet i rozpiska nagrody jako czyste funkcje. `szczyt.js` tylko ich używa, `szczyt.css` dostaje style z makiety, `scripts/d2jsp-strona.py` dokłada plik.
   - `src/d2jsp/map-after.tsx`, `api.ts`, `src/text/map-text.ts`, `d2jsp.css`: nagroda, „Dorzucasz +25”, deszcz monet w oknie po skoku.
7. **Objaw → moduł:** złe punkty, godziny, nagroda, właściciel → `telemark-mapa-zasady.js`; dobry zapis, a zły odczyt → `widok` w `telemark-mapa.js`; licznik skacze albo zegar kłamie → `zarobek.js`; światła → `mapa.js`; karta, pasek, tabela → `szczyt.js`; okno po skoku → `map-after.tsx`.

Sposób: punkty przy odczycie i słabnięcie znane dobre (W-posiadanie, W-slabnie), pula znana, u nas nie próbowana (agent sposob 24.12). Warunek: numer, pula i zapis skoku w jednej transakcji.

## Dane (dokument sezonu `tm_mapa/{sezon}`)
- `zasady`: zostają od, do, slabnie (20 i 40 dziesiątych na dobę), limit, skocznie, dzien0. Dochodzą `pory` (skocznia → 0–3 w dniu dzien0) i `stawki`. Znikają `naGodzine` i `zarabiaOd`. **Brak `stawki` = stary sezon: serwer traktuje go jak nieistniejący i nic w nim nie zmienia.**
- `wl[skocznia]`: jak dziś, `sila` w nowych krokach, dochodzi `t` skoku.
- `zar[konto][skocznia]`: zakończone posiadania, sekundy świecenia × stawka (zastępuje `sek`). `nagrody[konto]`: suma nagród.
- `pula[skocznia]`: `{start, kto: {konto: {n, pkt}}}`, zakładana przy pierwszym zajęciu, po przejęciu od nowa. Nagroda = start + suma `pkt`, więc rozpiska zgadza się także po zmianie stawki.
- `dz`: `{day, zar, nag}` na konto, dla liczb „Dziś”; zaczyna się od zera przy pierwszym zapisie nowego dnia.
- `przejecia` (30 ostatnich) dostają `nag`; `dorzuty`: 12 ostatnich `{nr, hill, kto, t, ile}` dla paska „Dorzucili”.
- `t`: chwila ostatniego skoku; następny nie dostaje wcześniejszej, a na starcie jest równa `od`.
- W skoku: `nr`, a przy przejęciu `nag: {ile, start, skokow, swoje, swojePkt}` (swoje = ile z tych skoków oddał sam zwycięzca), przy nieudanym `dorzut` i `pula` po nim. Z tego powtórzona wysyłka dostaje tę samą odpowiedź; do niczego innego te pola nie służą i `przelicz` ich nie poprawia.
- **Skoki sprzed zerowania** zostają na miejscu (▶ przy rekordach dalej działa). Do sezonu należy tylko skok z `nr`; starsze `przelicz` dostaje wyłącznie jako własne wzory do porównania kopii, bo na żywo też są porównywane. `rowny` porównuje `wl`, `zar`, `nagrody` i `pula`.
- **`mapa-end`** przy sezonie bez `stawki` albo skoku zaczętym przed `od` odpowiada 409 „Ruszyły nowe zasady, ten skok się nie liczy”, bez zapisu, także przy powtórzonej wysyłce; sprawdza świeży dokument, nie pamięć serwera.
- Widok dla strony: przy skoczni pula z nickami i odcinki świecenia `{od, do, naGodzine}` na dziś, jutro i pojutrze; strona nie zna pór, stref czasu ani jednej wspólnej stawki. Przy graczu punkty, dzisiejszy zarobek i dzisiejsze nagrody. Odcinki są ucięte na końcu sezonu. Strona wysyła `v: 2`, bez tego odpowiedź to `{start: false}`; gra wysyła `v: 2` w `mapa-start`, bez tego dostaje odmowę 409.

Próba wzorów na sucho wyszła dobrze, liczby w pliku krytyki.

## Koszt
- Każdy oceniony skok zapisuje dokument sezonu, dziś tylko przejęcie. To najwyżej 1 zapis więcej na skok: około 200 dziennie przy 7 graczach, 720 przy 24 grających do końca limitu. Baza ma za darmo 20 tys. zapisów dziennie, używamy 1–2 tys. (`plan_szczytowanie_pomiary.md`).
- Odczytów nie przybywa: wspólny odczyt co 30 s i pytanie strony co 60 s bez zmian. Nic nie zapisuje się co godzinę.
- Dokument sezonu przyjmuje bez kłopotu około 1 zapisu na sekundę. Dziesięć osób skaczących naraz to około pół zapisu na sekundę; przy zderzeniu transakcja powtarza się sama.

## Wejście na prawdziwą grę
Kolejność tak dobrana, że do ostatniego kroku da się wrócić bez straty:
1. Start o 20:00. Mateusz zgadza się na zerowanie; wpis na forum pisze sam albo zatwierdza mój tekst. Jest w nim zdanie: o 20:00 odśwież stronę.
2. Około 19:30 wkleja serwer. Stary sezon jest nietknięty, ale schowany: mapa znika, Skocznie dnia działają.
3. Publikuję stronę (co najmniej 10 minut przed startem, bo tyle przeglądarki trzymają starą).
4. Miesiąc próbny tylko dla konta Mateusza (działa, bo sezon jest schowany): zajęcie niczyjej, nieudana poprawka własnej, zegar i licznik. Coś nie działa → wkleja przygotowane wcześniej jedno polecenie powrotu (kopia `git worktree` lotnika z `a2933e2`), ja cofam stronę i gra wraca z punktami.
5. O 20:00 wkleja `od-nowa`. Polecenie w jednej transakcji zapisuje kopię starego sezonu i graczy pod osobną nazwą, czyści i rusza. Gdy sezon ma już `stawki`, odmawia, więc drugie wklejenie po błędzie sieci nic nie psuje. Od tej chwili poprawiam tylko do przodu.

## Kroki
Do pierwszego pokazu prawie 3 godziny, całość około 5 godzin. Poprawki po ocenie Mateusza dochodzą osobno; nie wiem, ile ich będzie.

1. (40 min) **Zasady** i `test-mapa.mjs`: pory, godziny przy obu zmianach czasu, start w środku świecenia, słabnięcie (po 24 h −2 i −4, właściciel zawsze pierwszy), pula, niczyja, własna, upadek, kopia, po końcu, przejęcie w trakcie świecenia i przez kilka dni, „Dziś” przez północ, zmiana stawki nie rusza zdobytych punktów, miesiąc 2000 skoków odtworzony ze skoków równy zapisowi, ban, uznana kopia. Testy starych zasad (100 na godzinę, północ, 12:00) zastępuję nowymi, bo zmieniły się zasady.
2. (40 min) **Trasy** i `test-mapa-trasy.mjs`: odpowiedź po skoku, widok, dwie wysyłki tego samego skoku (jedno 25), 10 nieudanych naraz na jednej skoczni (250), dwa przejęcia naraz, `v: 2` w odczycie i starcie skoku, stary sezon niewidoczny i nietknięty także przez skok w locie, `od-nowa` (kopia, świeże 30, ten sam wiatr, drugie wywołanie odrzucone, skok sprzed zerowania odrzucony, stary własny ruch nadal rozpoznany jako kopia, potem `przelicz` równy zapisowi), `stawka`, `nagrody`, luty bierze ostatnią stawkę stycznia, puchar dla pierwszego w tabeli, gdy decydują nagrody, po banie suma z `nagrody` równa tabeli, liczba odczytów i zapisów.
3. (15 min) **Serwer testowy**: wdrożenie, raz powrót do starego serwera poleceniem powrotu (stare punkty wracają), znowu nowy, `od-nowa` na tamtejszym starym sezonie (próba generalna wejścia), kilka skoków, `przelicz` daje „równe”.
4. (50 min) **Mapa i karta** na prawdziwych danych z testu: światła, monety, zegary, wyskakujące punkty, karta z rozpiską. Skill `wyglad-wg-wzoru`.
5. (25 min) **Okno po skoku**: nagroda, „Dorzucasz +25”, deszcz monet, monety spadające na mapie po powrocie. **Pierwszy pokaz.**
6. (40 min) **Reszta strony**: licznik „Dziś”, paski „Dorzucili” i ciekawostki, zasady pod mapą, stany bez wzoru w makiecie (niczyja, zamknięty miesiąc, ostatni dzień, gość), telefon.
7. (30 min) **Sprawdzenie całości**: arkusz strona obok makiety (komputer 1920 i 2560, telefon 390; rano, wieczór, noc), nachodzenie napisów jak w `sprawdz.mjs`, `szczyt-strona.mjs`, sześć trybów `szczyt-proba.mjs`, licznik strony po 10 minutach zgodny z serwerem, przejście drogi jak gracz, agent `przeglad`. Pokaz całości.
8. (30 min + Mateusz) **Wejście** według sekcji wyżej, potem odczyt po godzinie i następnego dnia o 8:05.
9. (15 min) Zapisy: zasady, STAN, historia, spis sposobów, rozliczenie krytyków.

Pierwszy pokaz po kroku 5: Mateusz ocenia na stronie testowej, czy po nieudanym skoku i po przejęciu widać, skąd są monety i kiedy skocznia zarabia. Jeszcze zepsute: tabela bez „Dziś”, brak paska „Dorzucili”, telefon.

## Sprawdzenie balansu po 4 dniach
Polecenie `nagrody` odtwarza sezon tą samą funkcją co `przelicz`, niczego nie zapisuje i pisze: ile punktów poszło z godzin, a ile z nagród, średnia i największa nagroda, ile nagród wpadło między 0:00 a 8:00, a dla każdego gracza przejęcia, w których sam dorzucił co najmniej 5 razy, z liczbą skoków zepsutych (poniżej 80% wyniku do pobicia).
- Jedna osoba zrobiła tak 2 razy z co najmniej 10 zepsutymi skokami albo własne monety to ponad 1/4 wszystkich nagród → pokazuję Mateuszowi tabelę i liczę od nowa na prawdziwych skokach: dzień trzymania skoczni (800) wobec średniej nagrody.
- Dla każdej pary graczy: ile razy odbierali sobie nawzajem tę samą skocznię i ile z tego mieli nagród. Bez progu, bo zwykli rywale też tak grają; ocenia Mateusz.
- Zmiana liczb wchodzi od północy poleceniem `stawka`, bez zerowania.

## Karty umiejętności
Nie dotyczy, bo Telemark nie ma umiejętności postaci.

## Odrzucone drogi, ryzyka, furtki, krytyka
Krytyk: tak (12 plików kodu, dwa repo, nowy zapis danych i czas). Całość w `docs/plan_szczyt_nowe_zasady_krytyka.md`.

## Rozliczenie
(po wykonaniu)

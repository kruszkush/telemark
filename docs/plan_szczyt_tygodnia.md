# Plan: Szczytowanie tygodnia zamiast miesiąca (25.12.2026)

Mateusz 25.12: „niech to będzie turniej tygodniowy. dojdziemy do niedzieli i potem będzie nowy tydzień. to będzie szczytowanie tygodnia, co 7 dni”.

## Cel
Obecna gra kończy się w niedzielę 27.12 o północy i ktoś dostaje pierwszy szczyt tygodnia. W poniedziałek 28.12 o 0:00 mapa jest pusta, wszyscy mają 0 punktów i 30 skoków, a wiatr jest wylosowany od nowa. Tak samo w każdy następny poniedziałek. Gra nazywa się wszędzie „Szczytowanie tygodnia”.

## Czego ten plan nie robi
- Nie zmienia nagród (100 i 25), osłabiania, limitu 30 skoków ani godzin zarabiania. Stawka 100 obowiązuje od 26.12.
- Nie dodaje osobnego pucharu za miesiąc.
- Nie zmienia Skoczni dnia ani ich pucharów.
- Nie wprowadza ogólnego „rodzaju okresu” do ustawiania. Jest tydzień.

## Jak jest dziś (przeczytane w kodzie)
- `lotnik/serwer/telemark-mapa-zasady.js`: `PIERWSZY = 'm2027-01'` trwa do 1.02, potem klucze miesięcy. Numer skoku ma w pierwszych 4 cyfrach rok i miesiąc (`2701`). `do` leży w zapisie sezonu w bazie, więc sama zmiana kodu nie skróci trwającego sezonu.
- `telemark-mapa.js`: następny sezon powstaje sam przy pierwszym odczycie. Puchar ma klucz `'s' + key.slice(1)`. Rekord skoczni pamięta `odblok`, dzień, od którego wolno oglądać skok (dziś 2027-02-01).
- `telemark.js`: ma gotowe tygodnie ISO: `periodKeys`, `periodSpan`, `previous`.
- Strona: `szczyt.js` (nazwa miesiąca, strzałki), `zarobek.js` („w tym miesiącu już nie zarabia”), `rysuj.js` (historia, legenda), `szablon.html`. Gra: „W tym miesiącu już nie zarabia”.

## Wzorzec
Tabele okresów o stałym kluczu, jak tydzień w Skoczniach dnia: klucz tygodnia ISO liczony z polskiego dnia, nowy zapis zakłada się sam przy pierwszym odczycie, puchar zapisany raz 15 minut po końcu. To działa u nas od 15.11, bierzemy te same funkcje.

1. **Klucze sezonów.** Trwający zostaje pod `m2027-01`, bo pod tym kluczem leżą skoki i bilety, tylko kończy się 28.12 o 0:00. Następne to `w2026-53`, `w2027-01` itd. Porządek tekstowy się zgadza (`m` < `w`).
2. **Numer skoku.** Pierwszy sezon zostaje `2701`. Tydzień 1 roku 2027 dałby to samo, więc tygodnie mają numer powiększony o 40: `w2026-53` to `2693`, `w2027-01` to `2741`.
3. **Klucz pucharu.** Tygodnie: `s2026-53`, `s2027-01`. Trwający sezon dostaje `s2026-52` (tydzień 21–27.12), a nie `s2027-01`, bo ten należy do pierwszego tygodnia stycznia. Jedna funkcja `kluczPucharu(key)` dla przyznania i przeliczenia. Strona bierze daty tygodnia z końca sezonu (`sezon.do`), bez osobnego pola.
4. **Pory zarabiania.** Nowy tydzień bierze `dzien0` z poprzedniego sezonu, więc godziny dalej przesuwają się codziennie o jedną porę, także z niedzieli na poniedziałek.
5. **Stawka.** Nowy tydzień bierze ostatnią z poprzedniego sezonu, a gdy poprzedni nie powstał, z pierwszego. Stała 200 w kodzie zostaje tylko dla pierwszego startu i testów.

Objaw → moduł: zły koniec albo początek tygodnia → `zasady.js`; zły lub brakujący puchar → `puchar`/`szczyt`; zła nazwa na stronie → `szczyt.js`/`rysuj.js`.

Sposób: patrz „Uwagi” na końcu.
Krytyk: tak (model danych, 8 plików kodu).

## Kroki
1. **Zasady i `test-mapa.mjs`**: `sezonDnia` (od 2026-12-28 tygodnie), `poprzedniSezon`, `kodSezonu`, `czytajNumer`, `kluczPucharu`, `zasadySezonu` (tydzień pn–nd, także przez obie zmiany czasu), przesunięcie pór, stawka 100. Testy: 27/28.12, w53→w01, brak kolizji numerów i pucharów przez 5 lat.
2. **Trasy i `test-mapa-trasy.mjs`**: wzór klucza, zakładanie tygodnia, `szczyt`, komunikaty. Nowe polecenie `na-tygodnie`: w jednej transakcji ustawia trwającemu sezonowi `do` = 28.12 0:00 i podnosi `wersja`; poprawia `odblok` w rekordach skoczni ze skoków tego sezonu na 2026-12-28. Drugie wywołanie nic nie zmienia. Działa też po 28.12, jako ratunek (potem `przelicz --miesiac m2027-01`). Testy: punkty przed i po poleceniu równe, skok zaczęty w niedzielę o 23:59 i wysłany po północy nie wchodzi do nowego tygodnia, nowy tydzień pusty ze stawką 100, puchar `s2026-52` jeden, stary tydzień do obejrzenia pod strzałką.
3. **Strona**: „Szczytowanie tygodnia”, „szczyt tygodnia 21–27.12, gramy do niedzieli 27 grudnia”, strzałki po tygodniach (następny klucz z listy obejrzanych, bez liczenia miesięcy), „w tym tygodniu już nie zarabia”. Historia: szczyty tygodni jako plakietki w wierszu miesiąca swojego czwartku, tak jak narty tygodni. Legenda „Szczyt tygodnia”. Strona ma działać też z serwerem sprzed zmiany, bo wchodzą osobno. Skok dosłany po północy nie cofa strony do starego tygodnia (`przyjmij`: klucze `m` i `w`).
4. **Gra**: wszystkie napisy w `src/text/map-text.ts` i ich testy. Na koniec przeszukanie strony, gry i serwera pod „miesi”.
5. **Test na serwerze testowym**: wrzutka serwera i strony na test, `na-tygodnie` na teście, `mapa-smoke`, `szczyt-proba` (mysz i palec), zrzuty 2560×1440 i telefon. Nowy pusty tydzień i historia z 5 szczytami z przykładowych danych (`scripts/szczyt-strona.mjs`), bo serwer testowy ma prawdziwy zegar; północ sprawdza `test-mapa-trasy.mjs`.
6. **Prawdziwa gra, najpóźniej w niedzielę 27.12 o 22:00** (później nie wklejać bez przesunięcia stałej z datą przejścia, bo skoki po północy zostałyby w starym sezonie): serwer wkleja Mateusz, zaraz potem `na-tygodnie --prod`, potem strona. W poniedziałek po 0:15 sprawdzenie, czy przyznał się szczyt i czy ruszył nowy tydzień.
7. Ustalenia (`zasady_walka_o_skocznie.md`, stare oznaczone „zastąpione”), STAN, historia.

Pierwszy pokaz po kroku 5: Mateusz ocenia stronę testową (nazwy, nagroda, historia z kilkoma szczytami); jeszcze zepsute: nic w działaniu, na prawdziwej grze nadal miesiąc.

## Odrzucone drogi i ryzyka
- Przepisanie trwającego sezonu pod nowy klucz tygodnia: odrzucone, trzeba by przenieść skoki i unieważnić bilety w środku gry.
- Sama zmiana `do` w bazie bez kodu: odrzucone, od poniedziałku do lutego mapa stałaby zamknięta.
- Serwer nie zdąży wejść przed niedzielą: gra toczy się dalej jako miesięczna, nic się nie psuje; tygodnie ruszają od następnego poniedziałku, po zmianie dat w kodzie.
- Serwer wejdzie, a `na-tygodnie` nie: od poniedziałku rusza nowy tydzień, ale stary nie ma pucharu. Polecenie idzie więc zaraz po wrzutce.
- Pusta mapa co poniedziałek o północy: kto wtedy skacze, zajmuje niczyje skocznie. Za niczyją nie ma nagrody, a zarabianie zaczyna się o 8:00, więc da się je odebrać; po dwóch tygodniach sprawdzić raportem `nagrody`.

## Uwagi
- Sposób: znany dobry, W2 (agent sposob, 25.12).
- Krytyk (plan-critic, 1 runda): przyjęte wszystkie 8 uwag: data przejścia jako stała i termin wrzutki, ciągłe pory, `na-tygodnie` także po terminie, wszystkie napisy gry i serwera, skok dosłany po północy, zrzuty z przykładowych danych, strona przed poniedziałkiem 0:15, `nagrody` 28.12 z `--miesiac m2027-01`.
- Kolejność pucharów w tabeli bez zmian: szczyt przed nartami tygodnia.

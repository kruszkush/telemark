# Plan nowych zasad Szczytowania: odrzucone drogi, ryzyka, próba, furtki, krytyka (24.12.2026)

Plan: `docs/plan_szczyt_nowe_zasady.md`.

## Odrzucone drogi
- Stare i nowe zasady obok siebie w kodzie: dwa sposoby liczenia i dwa zestawy testów dla przejścia trwającego pół godziny.
- Nowy klucz sezonu zamiast `od-nowa`: klucz jest w numerach skoków, pucharach i adresie strony.
- Nagroda liczona przy odczycie ze skoków: każdy odczyt mapy czytałby setki dokumentów.
- Osobny dokument na pulę: dwa dokumenty w transakcji i dwa odczyty zamiast jednego.
- Zmiana stawki w środku dnia: strona musiałaby znać dwie stawki naraz.

## Ryzyka
- Pośpiech na pustej mapie: kto pierwszy, ma dużo skoczni. Start o 20:00, gdy większość nie śpi, wyrównuje szanse, a bez nagród za niczyje pierwszeństwo daje mało.
- Pule urosłe przez dzień zbiera ten, kto skacze po północy świeżymi 30 skokami. Zasada przyjęta („przejmować można całą dobę”), mierzę to po 4 dniach.
- Dwaj znajomi mogą odbijać sobie jedną skocznię coraz lepszymi skokami: każde przejęcie to 100, więc 60 skoków to teoretycznie do 5900 punktów na dwóch. Czy da się tyle razy poprawiać wynik o odrobinę, nie sprawdzone. Nagrody nie ruszam, pokazuje to raport po 4 dniach.
- Mapa jest wyższa (telefon 594 zamiast 366 punktów): na małym laptopie tabela może zejść niżej. Widać to w kroku 7.
- Biegnące setne i animacje na 23 skoczniach mogą zwolnić słaby telefon: krok 7 mierzy klatki, zapas to setne tylko w tabeli.

## Próba na sucho
Próba na sucho 24.12 (skrypt poza repo): 8000 zmyślonych skoków 9 graczy z zegarami rozjechanymi o ±2 s, 696 przejęć i zmiana stawki w środku. Odtworzenie po numerach równe zapisowi, suma zarobku równa sumie godzin świecenia zajętych skoczni, dokument 8,4 KB, punkty 9 graczy liczą się 0,3 ms.

## Furtki
Zwiad `plan-furtki` 24.12. Wpuszczone (około 15 minut, kroki 1, 2 i 4): godziny świecenia w stawkach, pula w punktach, odcinki świecenia ze stawką.

| A co z…? | Stan |
|---|---|
| inna stawka, nagroda albo godziny świecenia w środku miesiąca | obsłużone |
| złota skocznia dnia, skocznie warte różnie | tanie teraz, wpuszczone (same dane) |
| kronika skoczni, największa nagroda miesiąca, najlepszy dzień gracza | tanio później, dane są w skokach |
| „gdy Cię nie było”, drużyny, tarcza po przejęciu, osobne premie | tanio później |
| świecenie w nocy | wymagałoby innego liczenia przy zmianie czasu |
| słabnięcie inne dla każdego gracza | drogie zawsze: właściciel zmieniałby się bez skoku |

Krytyk: tak (12 plików kodu, dwa repo, nowy zapis danych i czas).

## Uwagi krytyków
Runda 1, 24.12: `plan-critic` i `krytyk-google`, oba „po poprawkach”, 18 uwag, 12 różnych. `weryfikator` potwierdził wszystkie i wybrał najprostsze poprawki. Runda 2 nie wykonana: poprawki to reguły i testy, sposób i model danych bez zmian.

| Uwaga | Kto | Co zrobiłem |
|---|---|---|
| nie wiadomo, co ze skokami sprzed zerowania przy przeliczeniu (krytyczna) | obaj | do sezonu należy skok z `nr`, starsze tylko jako wzory kopii, test |
| drugie `od-nowa` kasuje nowy sezon i kopię starego | obaj | jedna transakcja i odmowa, gdy są `stawki` |
| stare okno gry skacze dalej na nowych zasadach | obaj | `v: 2` przy starcie skoku, zdanie w zapowiedzi |
| po banie nagrody zapisane w skokach są stare, a raport je czyta | obaj | raport odtwarza sezon, pól w skokach nie używa |
| skok w locie i powtórzona wysyłka przy schowanym sezonie dają błąd serwera | obaj | jedna reguła 409 |
| „kopia nie dokłada” nieprawdziwe dla słabszej kopii | obaj | zmieniony zapis, kopia dostaje `nr` |
| dwóch graczy odbija sobie skocznię po 100 | google | ryzyko i tabelka par w raporcie |
| puchar czyta usuwane pole `sek` | google | jedna funkcja punktów, test |
| zegar w ostatnim dniu miesiąca liczy do dnia, który się nie liczy | google | odcinki ucięte, napis |
| skutek bana dla cudzych punktów | plan-critic | na liście decyzji Mateusza |
| powrót do starego serwera bez polecenia | plan-critic | gotowe polecenie, próba w kroku 3 |
| czas do pierwszego pokazu zaniżony | plan-critic | prawie 3 godziny |

Odrzucone poprawki (za ciężkie, wystarczyła prostsza): przepisywanie nagród w każdym skoku przy przeliczeniu, numer wersji w bilecie, `od-nowa` w dwóch etapach, próg dla par graczy. Uwaga `plan-critic`, że godziny w `stawki` i raport `nagrody` można wyciąć: zostają, bo kosztują kilka minut, a raport jest potrzebny do sprawdzenia znanego ryzyka.

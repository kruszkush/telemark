# Plan „Szczytowanie miesiąca”: odrzucone drogi, ryzyka, furtki, krytyka (23.12.2026)

Plan: `docs/plan_szczytowanie.md`.

## Odrzucone drogi
- Dodać mapę do dzisiejszych tras `start` i `end`: każdy błąd mapy psułby Skocznie dnia.
- Wiatr minimalnie inny w każdym skoku zamiast blokady kopii: łamie ustalenie „zawsze ten sam wiatr dla wszystkich”.
- Zapis punktów co godzinę: koszt i ryzyko rozjazdu; niepotrzebny.
- Szeroka blokada podobnych skoków (próg 0,20 na samym ruchu): na klawiaturze mogłaby zabierać uczciwe skoki.

## Ryzyka
- Okno po skoku a schowana myszka: krok 6 sprawdza to pierwsze. Zapas: okno na osobnym ekranie, jak dziś powrót do Skoczni dnia.
- Gracze poznają skocznię i wyniki urosną do sufitu. Próba z wynikami wyższymi o 6 punktów dała podobny obraz. Tempo osłabiania to dwie liczby, zmieniane tylko od nowego miesiąca.
- Jedna osoba wygrywa zawsze: tak wyszło w 48 z 48 próbnych miesięcy. Plan tego nie rozwiązuje; oceniamy po styczniu.
- Uczciwy skok uznany za kopię: każdy przypadek trafia do dziennika, a skok da się przywrócić przeliczeniem miesiąca.
- Bezpiecznik kosztów przy 0,50 funta wyłącza obie gry: strona pyta rzadko, zużycie sprawdzane 24 i 27 grudnia oraz 2 stycznia.

## Furtki
Zwiad `plan-furtki` 23.12, wpuszczone do danych (ok. 40 minut, w krokach 1 i 4): miejsce skoku w jego numerze, zasady i ziarna zapisane przy miesiącu, historia przejęć w skokach, sekundy osobno na skocznię.

| A co z…? | Stan |
|---|---|
| inne osłabianie, limit albo długość sezonu od nowego miesiąca | tanie teraz, wpuszczone |
| skocznie warte różnie, „złota skocznia dnia” | tanie teraz, wpuszczone (same dane) |
| ile razy skocznia była odbita, najdłuższe panowanie | tanie teraz, wpuszczone (same dane) |
| usunięcie oszusta w środku miesiąca | obsłużone: polecenie „przelicz miesiąc bez konta X” (krok 1, próba w kroku 5) |
| mniej albo więcej skoczni na mapie | obsłużone od nowego miesiąca |
| drużyny, tarcza po przejęciu, osiągnięcia, powiadomienia | tanio później |
| osłabianie inne dla każdego gracza | drogie zawsze: właściciel zmieniałby się bez skoku |

Zanotowane: fizykę skoku zmieniamy tylko od nowego miesiąca. Pomysły w `docs/ideas.md`: kronika skoczni, „gdy Cię nie było”, film miesiąca.

## Krytyk
Krytyk: tak (ok. 10 plików kodu, dwa repo, nowy zapis danych). Runda 1, 23.12: `plan-critic` i `krytyk-google`, oba „wymaga poprawek”, bez zmiany sposobu ani podziału. Runda 2 nie wykonana: poprawki to progi, teksty i dopisane sprawdzenia, a jedyną poważną (kopie) zmierzyłem.

| Uwaga | Kto | Co zrobiłem |
|---|---|---|
| miara kopii zabiera uczciwe skoki, głównie na klawiaturze (krytyczna) | obaj | nowa reguła: ruch i przyciski razem, zmierzona |
| kopię da się przesunąć o kilka klatek | google | potwierdzone (11–18 z 53), wyrównanie do początku ruchu |
| stara flaga wraca po zdobyciu skoczni | obaj | numer zmiany, świeży stan w odpowiedzi po skoku |
| mamuty zamarzają przy 2 punktach | google | potwierdzone (30–41%), mamucie 4 punkty |
| nikt nie skoczy na prawdziwym serwerze przed startem | plan-critic | ukryty miesiąc próbny w kroku 11 |
| koszt zaniżony, bezpiecznik | plan-critic | potwierdzone, a próg jest jeszcze niższy (0,50 funta); rzadsze pytania |
| powtórzona wysyłka kopią samej siebie | plan-critic | wyrok w transakcji, test dwóch wysyłek naraz |
| skok w kolejce nie zna swojej gry | obaj | trasa zapisana przy skoku |
| okno po skoku sprawdzane za późno | plan-critic | pierwsza rzecz w kroku 6 |
| usunięcie oszusta obiecane bez wykonania | obaj | polecenie w kroku 1, próba w kroku 5 |
| skąd kolor gracza | obaj | pierwszy wolny z listy, zapisany w miesiącu |
| zasady pod mapą, widok przed 12:00, stany okna, miejsce mapy, szare ▶ | google | dopisane |
| skok za 0 punktów, szczyty w osobnym zbiorze, ziarno testu i prawdziwej strony | obaj | dopisane |

Agent `weryfikator` 23.12: 9 poprawek dobrych, 4 do doprecyzowania, wszystkie wpisane (wspólny odczyt 30 s zgodnie z ustaleniem, własne skoki po powrocie, miesiąc próbny bez wpływu na rekordy, cofnięcie pomyłki przy kopii, skąd skoki palcem).

Odrzucone: kolor na stałe z numeru konta (plan-critic), bo dwóch graczy mogłoby dostać ten sam. Pasek i „Twoje skoki dziś” od razu do B (plan-critic): zostają w A, ale odpadają pierwsze, gdy zabraknie czasu.

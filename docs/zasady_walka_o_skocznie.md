# Szczytowanie tygodnia (do 25.12.2026 „Szczytowanie miesiąca”, dawniej robocza nazwa „Walka o skocznie”): ustalenia z Mateuszem (rozmowa 22.12.2026)

Druga gra obok Skoczni dnia, na miesiąc albo dłużej. Na żywo od 23.12.2026 (zastąpione 24.12: „w grze jej nie ma”). Pierwsza makieta: `proto/walka-o-skocznie/index.html` (składa `zbuduj.py`, klika i robi zrzuty `sprawdz.mjs <folder>`). Mateusz przyjął szóstą wersję makiety 23.12 („tak, przyjęta”). Makieta jest wzorem wyglądu dla prawdziwej gry.

## Tygodnie (Mateusz 25.12.2026: „niech to będzie turniej tygodniowy”)
- Gra trwa od poniedziałku 0:00 do niedzieli o północy, co 7 dni. Trwająca od 25.12 kończy się 27.12 o północy i jest pierwszym tygodniem. Nowy tydzień: pusta mapa, 0 punktów, nowy wiatr, ostatnia stawka; godziny zarabiania dalej przesuwają się codziennie o jedną porę.
- Nazwa „Szczytowanie tygodnia”, nagroda „szczyt tygodnia”. W historii mistrzów szczyty stoją w wierszu miesiąca pod nartami tygodni. Plan: `docs/plan_szczyt_tygodnia.md`.
- Zastępuje niżej wszystko o miesiącu jako sezonie, szczycie miesiąca, początku w lutym i nazwie.
- Duże nagrody (Mateusz 25.12: „wersję A”, z `proto/nagrody-pulapy/arkusz.png`): na mapie nagroda ponad 300 to skrzynia ze złotem zamiast monet, ponad 500 większa skrzynia z iskrami i większą liczbą. Równe 300 i 500 zostają stopień niżej. Karta skoczni i paski nad mapą mają dalej monety.

## Nowe zasady punktów (rozmowa 24.12.2026; na prawdziwej grze od 24.12.2026, skakać można od 25.12 od 12:00; makieta `proto/szczyt-nowe-zasady/`, przyjęta przez Mateusza 24.12: „Wygląda to dobrze”)
Powód: skargi z forum (wątek t=110645916, strony 54–57). Skocznie zarabiają całą dobę, a o północy wyniki słabną i wraca 30 skoków, więc kto skacze po północy, zarabia, gdy inni śpią (24.12 między 0:00 a 0:19 były 22 przejęcia, potem żadnego do 8:00; osk4rr z 1447 punktów na 12430).
- Od 26.12.2026 od 0:00 skocznia daje właścicielowi 100 punktów na godzinę, czyli 400 dziennie (Mateusz 25.12: „zmniejsz to na 100”). Punkty zdobyte 25.12 zostają policzone po 200. Znane ryzyko: poniższy powód z 24.12.
- Zastąpione (25.12, teraz 100): skocznia daje właścicielowi 200 punktów na godzinę, czyli 800 dziennie (Mateusz 24.12: „możesz wpisać 200”). Powód: przy 100 dzień trzymania dawał 400, mniej niż duża nagroda (24.12 do 13:57 na Zajęczej mogło się uzbierać 650), więc obrona się nie opłacała. Pomiar 24.12, 13:57: 7 graczy, 189 skoków, 28 przejęć, najwyżej 161 nieudanych. Stawkę ma się dać zmienić później bez przeliczania punktów już zdobytych.
- Właściciel dostaje nagrodę tak samo jak wszyscy (Mateusz 25.12: „wolałbym, żeby działało dla niego tak, jak działa dla wszystkich”): pobije swój wynik, bierze całą nagrodę (najmniej 100), a na skoczni znowu leży 100; jego nieudany skok też dorzuca 25. Czas posiadania i zarobek z godzin się nie zerują. Powód: przy nagrodzie 1600 jedyną osobą, która nie może jej zdobyć, byłby ten z najlepszym wynikiem. Mateusz zna ryzyko, że właściciel będzie poprawiał swój słabnący wynik po trochu, i uważa, że nikt tak nie zrobi, bo wszyscy skaczą dobrze. Na „Na żywo” stoi „X poprawia swój wynik na …” z kwotą.
- Wynik skoku słabnie po trochu od chwili skoku: 2 punkty na dobę, mamucie 4, zamiast naraz o północy (Mateusz 24.12: „niech będzie tak powoli”; po wejściu do gry zastąpi osłabianie o północy). Zaczyna od razu po skoku i trwa całą dobę, niezależnie od godzin zarabiania: 0,1 punktu co 72 minuty, mamucie co 36 minut, więc dokładnie 24 godziny po skoku wynik jest niższy o 2 (mamucie o 4). Skakać można przez całą dobę, 4 godziny dotyczą tylko zarabiania. Wszystkie wyniki na skoczni spadają w tym samym tempie, więc skocznia nie zmienia właściciela bez skoku.
- Nagroda za przejęcie: zaczyna się od 100, każdy nieudany skok (skok, który nie zajął skoczni) dorzuca 25 (Mateusz 24.12 po obejrzeniu makiety; zastąpione: 10), dostaje ją raz ten, kto przejmie skocznię; potem znowu 100 (Mateusz 24.12). Zarobek za godzinę od niej nie zależy.
- Każda skocznia zarabia tylko w swoich 4 godzinach: 8–12, 12–16, 16–20 albo 20–24, w nocy żadna; godziny codziennie przesuwają się o jedną porę (pomysł Mateusza 24.12; „to może być”).
- Pokazanie: monety z liczbą to nagroda, zapalone reflektory to skocznia, która teraz zarabia, na karcie dwie linie: za przejęcie i potem. Przy skoczni jednocześnie nazwa, punkt K, odległość właściciela, nagroda w monetach i odliczanie (Mateusz 24.12; zastąpione: godziny od–do, sama godzina startu, „jutro”): przed startem „start zarobku za 22 h”, od 4 godzin przed startem w chłodnej ramce, w ostatniej godzinie w pomarańczowej; w trakcie żółty zegar „zarabia jeszcze 2:14:57”. Dokładne godziny są tylko na karcie. W tabeli przy graczu dzisiejszy zarobek rozdzielony: „Dziś 3 713 = 2 863,46 + monety 850”, czyli suma, punkty z godzin jako zielony licznik biegnący co setną, gdy skocznia zarabia, i nagrody za przejęcia (Mateusz 24.12; zastąpione: samo „+850 dziś” oraz ikonki lamp, bo wyglądały jak monitory).
- Przy świecącej skoczni wyskakuje zielone „+0,1” co 3,6 s i „+1” co 36 s, zgodnie ze 100 na godzinę od 26.12 (pomysł Mateusza 24.12; zastąpione 25.12: co 1,8 s i 18 s przy stawce 200).
- Nieudany skok to każdy, który nie dał pierwszego miejsca. Limitu nieudanych skoków jednego gracza nie ma (Mateusz 24.12: „nie podoba mi się taki limit”). Znane ryzyko: 28 zepsutych skoków i jeden dobry dają 800; sprawdzić po kilku dniach prawdziwej gry.
- Skąd nagroda (Mateusz 24.12: „nie wiadomo skąd są te 225”): na karcie „100 na start + 5 nieudanych skoków po 25” i kto ile dorzucił. Przy nieudanym skoku monety spadają na stosik skoczni z awatarem i „+25”, a w oknie po skoku stoi „Dorzucasz +25 do nagrody”. Wpisy o dorzuceniu mają osobny pasek „Dorzucili” po lewej, a ciekawostki po prawej, za przerywaną linią, z miejscem na najdłuższe zdanie (Mateusz 24.12), żeby nie zasypały „Na żywo”. Kształt z przyjętej makiety.
- Odrzucone 24.12: premia dla właściciela na koniec godzin, zarobek rosnący od zera, zapas na 4 godziny, zarabianie wszystkich skoczni dopiero od 12:00.
- Ile właściciel zarobił na skoczni, stoi tylko na karcie po kliknięciu, nie na mapie (24.12).
- Plan wdrożenia: `docs/plan_szczyt_nowe_zasady.md` (24.12). Przyjęty przez Mateusza 24.12 razem z rozstrzygnięciami: start od nowa ze świeżymi 30 skokami, o 20:00 w dniu, gdy wszystko jest gotowe; pierwsze zajęcie niczyjej skoczni bez nagrody; od 1 lutego zarabianie od 8:00 (zastąpione 24.12: od 12:00); po banie znikają też dorzucone monety. Zastąpione (25.12, właściciel ma tak jak wszyscy): nieudana poprawka własnej skoczni nie dokłada do nagrody, jak w makiecie.
- Start: 25.12.2026 o 12:00 (Mateusz 24.12 przed 20:00: „wszyscy mają Wigilię, nikogo nie ma, więc nie ma sensu teraz”). Przesunięta sama godzina w zapisie sezonu w bazie (`zasady.od`, `zasady.stawki[0].od`, `t`, `wersja` +1), bo `od-nowa` działa tylko raz; pory skoczni zostały te same.
- Zastąpione (24.12) co do godziny 20:00, reszta aktualna: start (Mateusz 24.12: „żeby to weszło wszystko na live'a, ale żeby się nie dało skakać do godziny 20”): sezon wyzerowany od razu, do 20:00 mapę widać, a na karcie skoczni zamiast „Skacz” stoi „Można od 20:00” z odliczaniem. Zastąpione: zerowanie dopiero o 20:00. Polecenie: `od-nowa --o 20:00`.
- Przy niczyjej skoczni nie ma monet (Mateusz 24.12 na stronie testowej: „chyba dobrze zrobiłeś”).
- Napis pod mapą: „Odbierz komuś skocznię, dostaniesz nagrodę od razu, co najmniej 100 punktów” (Mateusz 24.12: „Zmień napis”; zastąpione: „Przejmij skocznię…”, bo pierwsze zajęcie niczyjej skoczni nic nie daje; makieta ma stare brzmienie).

## Przyjęte przez Mateusza
- Mapa zimowych gór z 23 skoczniami, przy każdej awatar właściciela. Skocznię przejmuje ten, kto pobije wynik właściciela. Przejęcie działa od razu.
- 30 skoków dziennie na dowolne skocznie (osobno od 30 skoków Skoczni dnia).
- Na danej skoczni zawsze ten sam wiatr dla wszystkich.
- Skocznie zarabiają punkty co godzinę (jak kopalnie). Tabela na żywo: ile kto ma, ile zyskuje na godzinę.
- Wszystko na stronie głównej, bez zakładek: mapa, tabela, pasek na żywo „kto komu co zabrał”. Rekordy skoczni na dół albo rozwijane.
- Klik w skocznię otwiera kartę z wynikiem do pobicia i „Skacz” (nie zaczyna skoku od razu). Po każdym skoku, także po zdobyciu skoczni, zostaje się w oknie: „Jeszcze raz” albo „Wróć na mapę”; wszystkie 30 skoków można oddać na jednej skoczni (23.12; zastąpione: samo zamykanie okna po zdobyciu). Przejęcie działa od razu, mapa pokazuje zmianę po powrocie. Poprawienie własnego wyniku nie zeruje czasu posiadania ani zarobku.
- Historia mistrzów zostaje i obejmuje obie gry.
- W Skoczniach dnia tabela zostaje w grze, bo ogląda się ją po każdym skoku.
- Punkty zależą od samej skoczni, nie od przewagi nad rywalem.
- Wynik skoku to punkty za odległość i styl razem; okno po skoku pokazuje punkty i metry, bez rozbijania na odległość i styl.
- Skocznie na mapie są podobne do swoich z gry (kształt, podpory i kolory z `src/hills`, wyciąga je `proto/walka-o-skocznie/skocznie.mjs`). Awatary duże.
- Przy każdym graczu 30 małych, równych kwadracików: ile skoków oddał dziś; co 10 kropka w pasującym kolorze.
- Widać, że punkty rosną na żywo: w tabeli i na mapie. Na mapie ruch: śnieg i świąteczne ozdoby (bałwan, czapka Mikołaja).
- Przy liderach Skoczni dnia wracają informacje z dawnego rankingu: miesiąc, który tydzień, narty do zdobycia, punkty na dzień.
- Dół strony: tabela pucharów na całą szerokość pod mapą, pod nią historia mistrzów obok „Za co są puchary”.
- Zastąpione (25.12, tygodnie): nazwa gry: Szczytowanie miesiąca (22.12). Nagroda: szczyt stycznia, szczyt lutego itd.
- Mapa zawsze nocna, ozdoby świąteczne włączone, ładowanie punktu jako cienka obwódka awatara.
- Start 23.12.2026, od razu gdy gra jest gotowa. Końcówka grudnia i cały styczeń liczą się jako jeden miesiąc, od lutego zwykłe miesiące (Mateusz 23.12; zastąpione: start od pierwszego dnia miesiąca). Nagroda za pierwszy sezon: szczyt stycznia.
- Zbanowani w Skoczniach dnia są zbanowani także tutaj (Mateusz 23.12).
- Przy nazwie skoczni odległość skoku właściciela.
- Pasek na żywo podaje godzinę; najechanie na wpis pokazuje skocznię na mapie. Wybrana skocznia wyraźnie się wyróżnia (reszta ciemnieje, awatar pulsuje).
- Rekordy skoczni wspólne dla obu gier: liczy się najdłuższy skok, obojętnie w której grze. Serwer ma już jeden zapis rekordu na skocznię (`recHill` w `lotnik/serwer/telemark.js`).
- Koszt serwera ma zostać praktycznie zerowy: nic nie zapisuje się co godzinę, punkty liczy się z godzin przejęć; pasek i tabela na żywo z jednego wspólnego odczytu dla wszystkich.
- Karta skoczni pokazuje same fakty: nick, od kiedy ma skocznię, zarobek, odległość, punkty. Bez zdań tłumaczących, co się stanie po skoku. Wiatr dokładnie taki, jaki stoi w okienku na belce, gdy zaczyna się skok: ta sama strzałka i ta sama liczba, bez dopisków (Mateusz 27.12: „niech po prostu pokazuje ten wiatr, co jest pokazany, gdy się zaczyna skok i tyle”). Zastąpione (27.12): chorągiewka z gry i sama część wiatru wzdłuż skoczni z napisem „pod narty” albo „w plecy”.
- Osłabiony wynik: pierwotny przekreślony, obok ile już odjęto, pod nim aktualny.
- Po skoku tabela tej skoczni, wygląd jak tabela „Dziś” w grze: miejsce, nick, odległość, punkty (najlepszy skok), skoki dziś i łącznie. Są w niej wszyscy, którzy skakali, także bez powodzenia.
- Pod paskiem na żywo ciekawostki o próbach (np. „Kupcia ma już 29 skoków na Orlej i dopiero 3. miejsce”).
- Karta skoczni ma pod właścicielem listę kolejnych miejsc (2., 3., 4. i dalej) z odległością i punktami (23.12).
- Karta i okno po skoku mają wygląd kart z gry: czarne tło, granatowy pasek z nazwą, wypukły żółty przycisk, własny nick na błękitno (23.12).
- Wiatr w plecy ma mieć trochę mniej niż połowa skoczni, a losowanie nie może dać np. 80% skoczni w plecy (Mateusz 23.12: „skoki z wiatrem w plecy powinny być trochę mniejszością”). Liczba nie jest stała, co sezon 6–9 z 23 (Mateusz 23.12: „istnieje wariacja”; zakres mój, `docs/plan_szczytowanie.md`).
- Telefon ma osobną, pionową mapę w trzech kolumnach, cała szerokość widoczna bez przesuwania w bok (23.12).

## Moje propozycje, widoczne na makiecie i przyjęte razem z nią 23.12 (osobno o nich nie rozmawialiśmy)
- Wynik właściciela słabnie co dzień (na makiecie 2 punkty), żeby nie zarabiał bez grania. Tak samo słabną wyniki wszystkich w tabeli skoczni, więc pierwsze miejsce ma zawsze właściciel.
- Zastąpione (25.12, tygodnie): sezon to miesiąc kalendarzowy: potem pusta mapa i nowe wiatry; zwycięzca dostaje „szczyt miesiąca” (zielona góra) w historii i tabeli pucharów.
- Każda skocznia daje tyle samo: 100 punktów na godzinę (setki, żeby licznik ruszał się na oczach).
- Tabele tygodnia, miesiąca i roku przechodzą ze strony do gry (przełącznik Dziś, Tydzień, Miesiąc, Rok); na stronie jeden rząd z czterema liderami.
- Zastąpione (25.12, szczyt co tydzień): nagroda tylko za miesiąc („szczyt miesiąca”), bez tygodniowej i rocznej; rok widać po liczbie szczytów w tabeli pucharów. Nagroda i liczba dni do końca stoją nad tabelą.
- Strzałka przy tabeli pokazuje końcową tabelę poprzednich miesięcy.
- Awatary na mapie jako pikselowe flagi wbite w zeskok i delikatniejsze kolory terenu (domyślne na przyjętej makiecie; przełącznik na okrągłe zdjęcia był tylko do porównania).

## Rozstrzygnięte w planie
Kopiowanie, oglądanie skoków, słabnięcie, gość, północ, początek sezonu, wiatr, awaria i bany: `docs/plan_szczytowanie.md`, sekcja „Rozstrzygnięcia”. Mateusz widział je 23.12 i kazał budować od razu.

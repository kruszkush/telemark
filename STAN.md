# STAN: Telemark na stronie licznika d2jsp

Ustalenia: `docs/zasady_d2jsp.md` (Skocznie dnia), `docs/zasady_strona_telemark.md` (strona), `docs/zasady_walka_o_skocznie.md` (druga gra). Plan i model danych gry: `docs/plan_d2jsp.md`. Historia: `docs/history.md`.

## Stan (25.12.2026, 12:00)
- Na żywo: https://kruszkush.github.io/d2jsp-licznik/ (Skocznie dnia i „Szczytowanie miesiąca”), testowa pod `/test/`. Ostatnia wrzutka 25.12 po południu: strona 16.7, Telemark `f20df40` (licznik „Twoje skoki dziś” przy starym zapisie konta); testowa 25.0-test została na `5a07991`, serwer lotnika z 25.12 (prod i test ten sam kod): właściciel bierze nagrodę za pobicie swojego wyniku.
- „Szczytowanie miesiąca” ma nowe zasady punktów (4 godziny zarabiania, od 26.12 od 0:00 po 100 na godzinę zamiast 200, nagroda w monetach, słabnięcie po 0,1). Prawdziwy sezon `m2027-01` wyzerowany 24.12 o 15:06, skakać można od 25.12 od 12:00 (przesunięte 24.12 o 19:58 z 20:00, bo Wigilia), koniec 31.01.2027. Stare punkty leżą w kopii `m2027-01-stare-zasady` w bazie.
- Repo: gałąź `d2jsp`, po każdym commicie `git push moje d2jsp`; `origin` (autor gry) zablokowany. Serwer: `~/Vibe coding/lotnik/serwer/telemark.js` i `telemark-mapa.js`. Strona: `d2jsp/strona-glowna/`, składa ją `scripts/d2jsp-strona.py`.
- Publikacja: `LICZNIK="$HOME/Vibe coding/d2jsp-licznik" sh scripts/d2jsp-publikuj.sh test|prod`; serwer `GCLOUD=~/google-cloud-sdk/bin/gcloud sh serwer/deploy.sh test` w lotniku. Wersję prod serwera wkleja Mateusz (24.12 wyjątkowo zrobił to Claude na jego słowo). Zmiana symulacji: najpierw `sh scripts/d2jsp-sim-do-lotnika.sh`.
- Szybkie sprawdzenie: `npx vitest run src/d2jsp` (24.12: 42 przeszły, 1 pominięty) i `node test-telemark.mjs` w lotniku (24.12: wszystko ok). Inne: `node scripts/d2jsp-sim-node.mjs`, `node scripts/d2jsp-strona-zrzuty.mjs <folder>`, makieta `node proto/walka-o-skocznie/sprawdz.mjs <folder>`.

## Następny krok
00. Tygodnie (`docs/plan_szczyt_tygodnia.md`) są na prawdziwej grze od 25.12 wieczorem (strona 16.8, serwer i `na-tygodnie` wkleił Mateusz; koniec pierwszego tygodnia 28.12 o 0:00). W poniedziałek 28.12 po 0:15 sprawdzić, czy zwycięzca dostał szczyt i czy ruszył nowy tydzień.
0a. Skrzynie przy dużych nagrodach: na teście, na prawdziwą stronę po zgodzie Mateusza (`d2jsp-publikuj.sh prod`, serwera nie trzeba).
0. 25.12 po 12:00: czy pierwsi gracze skaczą i zarabiają (`node scripts/mapa-admin.mjs stan --prod` w lotniku), 26.12 o 8:05: czy w nocy nikomu nic nie przybyło z godzin i czy świecą skocznie z pory 8–12.
1. Balans po 4 dniach, 28.12 (także: ile nagród poszło za poprawianie własnego wyniku): `node scripts/mapa-admin.mjs nagrody --miesiac m2027-01 --prod`, progi w `docs/plan_szczyt_nowe_zasady.md`. Zmiana liczb: `stawka`, bez zerowania.
2. Zużycie bazy sprawdzić 27.12 i 2.01; 1.02 po 0:15 sprawdzić, czy przyznał się szczyt stycznia.
3. Do oceny Mateusza: okno po skoku ma stałą wysokość, więc przy jednej lub dwóch osobach w tabeli zostaje pod nią duże czarne pole.

Sprawdzenia: tabele w grze `node scripts/tabele-gry.mjs <folder>`; mapa: `node --test scripts/zarobek.test.mjs`, `python3 scripts/d2jsp-strona.py /tmp/x.html test 99.9 x`, potem `node scripts/szczyt-strona.mjs /tmp/x.html <folder>` (zrzuty) i `STRONA=/tmp/x.html LAD=30 node scripts/szczyt-proba.mjs <folder> mysz|palec|siec|gosc|strona|stronatel [own-N]` (prawdziwe skoki na teście; także wyjscie|wyjscietel; strona i stronatel potrzebują niczyjej skoczni); 24.12 wszystkie osiem przeszło. Serwer: `node test-mapa.mjs`, `node test-mapa-trasy.mjs`, `node out/mapa-smoke.mjs` w lotniku.
Do obejrzenia w kroku 10: skoki dziś innych graczy w tabeli mogą być spóźnione do 2 minut (tak ma być, oszczędza bazę).

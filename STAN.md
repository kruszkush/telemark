# STAN: Telemark na stronie licznika d2jsp

Ustalenia: `docs/zasady_d2jsp.md` (Skocznie dnia), `docs/zasady_strona_telemark.md` (strona), `docs/zasady_walka_o_skocznie.md` (druga gra). Plan i model danych gry: `docs/plan_d2jsp.md`. Historia: `docs/history.md`.

## Stan (23.12.2026)
- Na żywo: https://kruszkush.github.io/d2jsp-licznik/ (strona i gra Skocznie dnia), testowa pod `/test/`. Ostatnia wrzutka 20.12: strona 16.2, Telemark 8a3c4cf.
- Druga gra „Szczytowanie miesiąca” (mapa 23 skoczni do przejmowania), wydanie A: zrobione kroki 0–9 z `docs/plan_szczytowanie.md`, na serwerze testowym (lotnik `0ee2f5b`) i na stronie testowej (24.2-test, Telemark 15742f5). Na prawdziwej stronie i serwerze nie ma z niej nic, sezon nie ruszył.
- Repo: gałąź `d2jsp`, po każdym commicie `git push moje d2jsp`; `origin` (autor gry) zablokowany. Serwer: `~/Vibe coding/lotnik/serwer/telemark.js` i `telemark-mapa.js`. Strona: `d2jsp/strona-glowna/`, składa ją `scripts/d2jsp-strona.py`.
- Publikacja: `LICZNIK="$HOME/Vibe coding/d2jsp-licznik" sh scripts/d2jsp-publikuj.sh test|prod`; serwer `GCLOUD=~/google-cloud-sdk/bin/gcloud sh serwer/deploy.sh test` w lotniku. Wersję prod serwera wkleja Mateusz. Zmiana symulacji: najpierw `sh scripts/d2jsp-sim-do-lotnika.sh`.
- Szybkie sprawdzenie: `npx vitest run src/d2jsp` (23.12: 34 przeszły, 1 pominięty) i `node test-telemark.mjs` w lotniku (23.12: wszystko ok). Inne: `node scripts/d2jsp-sim-node.mjs`, `node scripts/d2jsp-strona-zrzuty.mjs <folder>`, makieta `node proto/walka-o-skocznie/sprawdz.mjs <folder>`.

## Następny krok
Mateusz przerwał 23.12 przed krokiem 10, bo zmienia konto. Zostało, po kolei:
1. Sprawdzić, że `/test/` pokazuje 24.2-test (GitHub po publikacji potrzebuje paru minut), i otworzyć ją Mateuszowi w Brave do oceny. Równolegle agent `przeglad` na całość (wzór `proto/walka-o-skocznie/`). Poprawić uwagi.
2. Krok 11: Mateusz wkleja `cd ~/"Vibe coding/lotnik" && GCLOUD=~/google-cloud-sdk/bin/gcloud sh serwer/deploy.sh prod`; potem publikacja strony `prod`; potem w lotniku `node scripts/mapa-admin.mjs proba <nick Mateusza> --prod` (nick potwierdzić u niego), jego 3 skoki, `proba-koniec --prod`. Dopiero gdy próba bez błędu, Mateusz sam wkleja `node scripts/mapa-admin.mjs start --prod`.
3. Krok 12: odczyt po pierwszych skokach, „Rozliczenie” w planie, `docs/history.md`. Zużycie bazy sprawdzić 24 i 27.12 oraz 2.01.

Sprawdzenia mapy: `python3 scripts/d2jsp-strona.py /tmp/x.html test 99.9 x`, potem `node scripts/szczyt-strona.mjs /tmp/x.html <folder>` (zrzuty) i `STRONA=/tmp/x.html LAD=8 node scripts/szczyt-proba.mjs <folder> mysz|palec|siec|gosc|strona|stronatel [own-N]` (prawdziwe skoki na teście; tryby strona i stronatel potrzebują niczyjej skoczni, own-17 i own-18 są już zajęte); 23.12 wszystkie sześć przeszło. Serwer: `node test-mapa.mjs`, `node test-mapa-trasy.mjs`, `node out/mapa-smoke.mjs` w lotniku.
Do obejrzenia w kroku 10: skoki dziś innych graczy w tabeli mogą być spóźnione do 2 minut (tak ma być, oszczędza bazę).

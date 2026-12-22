# STAN: Telemark na stronie licznika d2jsp

Ustalenia: `docs/zasady_d2jsp.md` (Skocznie dnia), `docs/zasady_strona_telemark.md` (strona), `docs/zasady_walka_o_skocznie.md` (druga gra). Plan i model danych gry: `docs/plan_d2jsp.md`. Historia: `docs/history.md`.

## Stan (23.12.2026)
- Na żywo: https://kruszkush.github.io/d2jsp-licznik/ (strona i gra Skocznie dnia), testowa pod `/test/`. Ostatnia wrzutka 20.12: strona 16.2, Telemark 8a3c4cf.
- Druga gra „Szczytowanie miesiąca” (mapa 23 skoczni do przejmowania): makieta `proto/walka-o-skocznie/index.html` przyjęta przez Mateusza 23.12 (44626d3). W prawdziwej grze, na stronie i na serwerze nie ma z niej jeszcze nic.
- Repo: gałąź `d2jsp`, po każdym commicie `git push moje d2jsp`; `origin` (autor gry) zablokowany. Serwer: `~/Vibe coding/lotnik/serwer/telemark.js` (commit 401b5b1). Strona: `d2jsp/strona-glowna/`, składa ją `scripts/d2jsp-strona.py`.
- Publikacja: `LICZNIK="$HOME/Vibe coding/d2jsp-licznik" sh scripts/d2jsp-publikuj.sh test|prod`; serwer `GCLOUD=~/google-cloud-sdk/bin/gcloud sh serwer/deploy.sh test` w lotniku. Wersję prod serwera wkleja Mateusz. Zmiana symulacji: najpierw `sh scripts/d2jsp-sim-do-lotnika.sh`.
- Szybkie sprawdzenie: `npx vitest run src/d2jsp` (23.12: 34 przeszły, 1 pominięty) i `node test-telemark.mjs` w lotniku (23.12: wszystko ok). Inne: `node scripts/d2jsp-sim-node.mjs`, `node scripts/d2jsp-strona-zrzuty.mjs <folder>`, makieta `node proto/walka-o-skocznie/sprawdz.mjs <folder>`.

## Następny krok
Plan prawdziwej gry „Szczytowanie miesiąca” gotowy 23.12: `docs/plan_szczytowanie.md` (obok `_pomiary.md` i `_krytyka.md`). Mateusz 23.12: budować od razu, start jeszcze dziś; końcówka grudnia i styczeń to jeden sezon. Teraz: budowa wydania A w nowym czacie, effort medium, od kroku 0 do 12. Potem wydanie B w następnych dniach i C przed 31 stycznia.

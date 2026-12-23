#!/bin/sh
# Publikacja Telemarku na stronie licznika (repo d2jsp-licznik, GitHub Pages; push = publikacja).
# Użycie (z katalogu telemark): sh scripts/d2jsp-publikuj.sh test|prod
#   test → https://kruszkush.github.io/d2jsp-licznik/test/ (serwer lotnik-test, hasło testerów), wersja X.Y-test +0.1
#   prod → https://kruszkush.github.io/d2jsp-licznik/ (serwer lotnik), wersja X.Y +0.1 („daj na official”, Mateusz 15.11).
#          Najpierw serwer: w lotniku `sh serwer/deploy.sh prod` (trasy /tm/* włączone), potem ta strona.
# Od 16.12.2026 cała strona (index.html) powstaje z d2jsp/strona-glowna/ (scripts/d2jsp-strona.py): strona Telemarka bez
# licznika postów i bez Lotnika; test różni się tylko paskiem WERSJA TESTOWA i serwerem (wybiera go strona.js po adresie).
# SUCHO=1: wszystko bez commita i pusha (sprawdzenie zmian w licznik: git diff; cofnięcie: git checkout docs && git clean -fd docs).
# Gra sama wybiera serwer po adresie strony (src/d2jsp/api.ts, d2jsp/strona.js). Wycofanie: `git revert <commit>` w licznik + push.
set -e
TRYB="$1"
case "$TRYB" in test|prod) ;; *) echo "użycie: sh scripts/d2jsp-publikuj.sh test|prod"; exit 1 ;; esac
SRC="$(cd "$(dirname "$0")/.." && pwd)"
LICZ="${LICZNIK:-/e/Vibe coding/d2jsp-licznik}"; [ -d "$LICZ" ] || LICZ="$HOME/Vibe coding/d2jsp-licznik"
NODE26="/e/Vibe coding/narzedzia/node26/node-v26.13.0-win-x64"
if [ "$TRYB" = test ]; then DIR=docs/test; SUF=-test; URL=https://kruszkush.github.io/d2jsp-licznik/test/
else DIR=docs; SUF=; URL=https://kruszkush.github.io/d2jsp-licznik/; fi
HTML="$LICZ/$DIR/index.html"
DST="$LICZ/$DIR/telemark"

cd "$SRC"
[ -d "$NODE26" ] && PATH="$NODE26:$PATH"   # Windows; na Linuksie Node z PATH
node node_modules/vite/bin/vite.js build -c vite.d2jsp.config.ts --logLevel warn
V=$(git rev-parse --short HEAD)
[ -f dist-d2jsp/index.html ] || { echo "brak dist-d2jsp/index.html"; exit 1; }

cd "$LICZ"
wypchnij() {
  timeout 60 git push --quiet && return 0
  echo "push nieudany, ponawiam po pull --rebase"
  timeout 60 git pull --rebase --quiet && timeout 60 git push --quiet
}
[ -n "$SUCHO" ] || timeout 60 git pull --rebase --quiet

rm -rf "$DST"
mkdir -p "$DST"
cp -r "$SRC/dist-d2jsp/." "$DST/"
cp "$SRC/d2jsp/strona.js" "$DST/strona.js"
cp "$SRC/d2jsp/strona-glowna/baner.png" "$DST/baner.png"

# Strona Telemarka (16.12.2026, bez licznika postów i bez Lotnika): cała strona z d2jsp/strona-glowna/ (scripts/d2jsp-strona.py),
# wersja strony X.Y z obecnej strony +0.1. Awatary z data.json licznika (nowy gracz: wpis w data.json, potem publikacja).
OLD=$(sed -n "s#.*<span class=\"ver\">\([0-9]*\.[0-9]*\)$SUF</span>.*#\1#p" "$HTML" | head -1)
[ -n "$OLD" ] || { echo "brak wersji X.Y$SUF w $HTML"; exit 1; }
NEW=$(echo "$OLD" | awk -F. '{ if ($2 >= 9) printf "%d.0", $1 + 1; else printf "%d.%d", $1, $2 + 1 }')
D2JSP_LICZNIK="$LICZ" python3 "$SRC/scripts/d2jsp-strona.py" "$HTML" "$TRYB" "$NEW" "$V"
grep -q ">$NEW$SUF<" "$HTML" && grep -q "telemark/strona.js?v=$V\"" "$HTML" || { echo "strona: brak wersji albo skryptu Telemarku"; exit 1; }

git add "$HTML" "$DST"   # tylko strona i Telemark: inne niezapisane pliki w docs/ (data.json, lotnik/) nie wchodzą do commita
if [ -n "$SUCHO" ]; then git reset --quiet; echo "SUCHO: wersja $NEW$SUF, Telemark $V, bez commita (licznik: git diff)"; exit 0; fi
if [ "$TRYB" = test ]; then MSG="Strona testowa: Telemark $V (wersja $NEW-test)"; else MSG="Live: Telemark $V na stronie glownej (wersja $NEW)"; fi
git commit --quiet -m "$MSG"
wypchnij
echo "opublikowano: wersja $NEW$SUF, Telemark $V → $URL"

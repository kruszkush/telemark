"""Składa makietę strony Telemarka: CSS i narty z obecnej strony licznika, karta Telemarka (d2jsp/strona.js),
zapisany odczyt /tm/tabele z prod, awatary z data.json licznika, 23 skocznie z kodu gry.
Użycie: python3 zbuduj.py <tabele.json>  →  index.html obok tego pliku."""
import json, re, sys
from pathlib import Path

TU = Path(__file__).resolve().parent
GRA = TU.parents[1]
LICZNIK = GRA.parent / "d2jsp-licznik" / "docs"

strona = (LICZNIK / "index.html").read_text(encoding="utf-8")
css = strona.split("<style>", 1)[1].split("</style>", 1)[0]
defs = re.search(r'<svg width="0" height="0".*?</svg>', strona, re.S).group(0)
avatars = json.loads((LICZNIK / "data.json").read_text(encoding="utf-8")).get("avatars", {})
tabele = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))

hills = {}
for f in ("own-hills.ts", "own-hills-large.ts"):
    src = (GRA / "src" / "hills" / f).read_text(encoding="utf-8")
    for m in re.finditer(r'id: "(own-\d+)",\s*name: "([^"]+)",\s*kPointM: (\d+)', src):
        hills[m.group(1)] = {"id": m.group(1), "name": m.group(2), "k": int(m.group(3))}
daily = (GRA / "src" / "d2jsp" / "daily.ts").read_text(encoding="utf-8")
lista = []
for m in re.finditer(r'name: "(mała|średnia|mamucia)", ids: \[([^\]]+)\]', daily):
    for hid in re.findall(r'"(own-\d+)"', m.group(2)):
        lista.append({**hills[hid], "g": m.group(1)})
lista.sort(key=lambda h: (["mała", "średnia", "mamucia"].index(h["g"]), h["k"]))
assert len(lista) == 23, len(lista)

lotnik = json.loads((TU / "lotnik-ranking-2026-12-16.json").read_text(encoding="utf-8"))
dane = "const TABELE = %s;\nconst AVATARS = %s;\nconst HILLS = %s;\nvar LOTNIK = %s;" % (
    json.dumps(tabele, ensure_ascii=False), json.dumps(avatars, ensure_ascii=False), json.dumps(lista, ensure_ascii=False),
    json.dumps(lotnik, ensure_ascii=False))
out = (TU / "szablon.html").read_text(encoding="utf-8")
out = out.replace("/*CSS_STRONY*/", css).replace("<!--DEFS-->", defs).replace("/*DANE*/", dane)
# Gra i powtórki w makiecie: prawdziwa gra ze strony głównej (w folderze makiety jej nie ma).
js = (GRA / "d2jsp" / "strona.js").read_text(encoding="utf-8")
stare = 'new URL("telemark/index.html", document.baseURI).href'
assert stare in js
js = js.replace(stare, '"https://kruszkush.github.io/d2jsp-licznik/telemark/index.html"')
out = out.replace("/*STRONA_JS*/", js)
out = out.replace("/*MAKIETA_JS*/", (TU / "makieta.js").read_text(encoding="utf-8"))
(TU / "index.html").write_text(out, encoding="utf-8")
print("index.html", len(out), "znaków, skoczni", len(lista))

"""Składa stronę Telemarka (d2jsp/strona-glowna/) w jeden plik index.html.
Użycie: python3 scripts/d2jsp-strona.py <wyjście.html> <test|prod> <wersja X.Y> <wersja Telemarka (?v=)>
  test: pasek WERSJA TESTOWA i „-test” przy wersji. Awatary z data.json licznika (D2JSP_LICZNIK, domyślnie ../d2jsp-licznik),
  23 skocznie z kodu gry. Podgląd bez serwera: PODGLAD=<zapisany odczyt /tm/tabele.json> podstawia ten odczyt zamiast serwera."""
import base64, json, os, re, sys
from pathlib import Path

GRA = Path(__file__).resolve().parents[1]
SRC = GRA / "d2jsp" / "strona-glowna"
LICZNIK = Path(os.environ.get("D2JSP_LICZNIK", GRA.parent / "d2jsp-licznik"))
out, tryb, wersja, tmv = sys.argv[1:5]
assert tryb in ("test", "prod"), tryb
assert re.fullmatch(r"\d+\.\d", wersja), wersja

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
avatars = json.loads((LICZNIK / "docs" / "data.json").read_text(encoding="utf-8")).get("avatars", {})
assert avatars, "brak awatarów w data.json"

dane = "const HILLS = %s;\nconst AVATARS = %s;" % (json.dumps(lista, ensure_ascii=False), json.dumps(avatars, ensure_ascii=False))
dane += "\nconst WYG = %s;" % (SRC / "skocznie.json").read_text(encoding="utf-8")
# czcionki gry do mapy „Szczytowanie tygodnia”
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
font = "".join('@font-face{font-family:"%s";font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}\n' % x for x in (
    ("Silkscreen", b64(GRA / "node_modules/@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff2"), "U+0000-00FF,U+2013-2014"),
    ("Telemark Polish", b64(GRA / "src/ui/fonts/telemark-polish.woff2"), "U+0104-0107,U+0118-0119,U+0141-0144,U+015A-015B,U+0179-017C")))
pod = os.environ.get("PODGLAD")
if pod:  # podgląd: zapisany odczyt zamiast serwera
    dane += "\nconst TABELE = %s;\nwindow.fetch = async (u) => new Response(JSON.stringify(TABELE), { status: 200 });" % Path(pod).read_text(encoding="utf-8")
w = wersja + ("-test" if tryb == "test" else "")
html = (SRC / "szablon.html").read_text(encoding="utf-8")
html = (html.replace("/*STARY_CSS*/", (SRC / "stary.css").read_text(encoding="utf-8"))
        .replace("<!--NARTY_SVG-->", (SRC / "narty.svg").read_text(encoding="utf-8").strip())
        .replace("/*DANE*/", dane)
        .replace("/*UKLAD_CSS*/", (SRC / "uklad.css").read_text(encoding="utf-8"))
        .replace("/*SZCZYT_CSS*/", font + (SRC / "szczyt.css").read_text(encoding="utf-8"))
        .replace("/*MAPA_JS*/", (SRC / "mapa.js").read_text(encoding="utf-8"))
        .replace("/*ZAROBEK_JS*/", (SRC / "zarobek.js").read_text(encoding="utf-8"))
        .replace("/*SZCZYT_JS*/", (SRC / "szczyt.js").read_text(encoding="utf-8"))
        .replace("/*RYSUJ_JS*/", (SRC / "rysuj.js").read_text(encoding="utf-8"))
        .replace("<!--PASEK_TESTOWY-->", '<div style="background:#b4441f;color:#fff;text-align:center;font:700 12px system-ui;letter-spacing:.12em;padding:3px">WERSJA TESTOWA</div>' if tryb == "test" else "")
        .replace("{{WERSJA}}", w).replace("{{TELEMARK}}", tmv))
for zn in ("{{WERSJA}}", "{{TELEMARK}}", "/*STARY_CSS*/", "<!--NARTY_SVG-->", "/*DANE*/", "/*RYSUJ_JS*/", "/*UKLAD_CSS*/", "/*SZCZYT_CSS*/", "/*MAPA_JS*/", "/*ZAROBEK_JS*/", "/*SZCZYT_JS*/", "<!--PASEK_TESTOWY-->"):
    assert zn not in html, zn
Path(out).write_text(html, encoding="utf-8")
print(out, len(html), "znaków, wersja", w, "Telemark", tmv)

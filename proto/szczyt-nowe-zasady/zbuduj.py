"""Składa makietę nowych zasad „Szczytowania miesiąca” (na bazie proto/walka-o-skocznie) w jeden plik index.html: styl i narty z d2jsp/strona-glowna, mapa.js, makieta.js,
rekordy z zapisanego odczytu /tm/tabele (22.12.2026), czcionki gry. Reszta danych (właściciele, punkty) jest zmyślona w makieta.js.
Użycie: python3 zbuduj.py"""
import base64, json, re
from pathlib import Path
TU = Path(__file__).resolve().parent; GRA = TU.parents[1]; SG = GRA / "d2jsp" / "strona-glowna"
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
hills = {}
for f in ("own-hills.ts", "own-hills-large.ts"):
    for m in re.finditer(r'id: "(own-\d+)",\s*name: "([^"]+)",\s*kPointM: (\d+)', (GRA / "src/hills" / f).read_text(encoding="utf-8")):
        hills[m[1]] = {"id": m[1], "name": m[2], "k": int(m[3])}
lista = [{**hills[i], "g": m[1]} for m in re.finditer(r'name: "(mała|średnia|mamucia)", ids: \[([^\]]+)\]', (GRA / "src/d2jsp/daily.ts").read_text(encoding="utf-8")) for i in re.findall(r'"(own-\d+)"', m[2])]
lista.sort(key=lambda h: h["k"]); assert len(lista) == 23
T = json.loads((TU / "tabele-2026-12-22.json").read_text(encoding="utf-8"))
uid = {r["nick"]: r["uid"] for o in T["okresy"] for r in o["rows"]}
av = json.loads((GRA.parent / "d2jsp-licznik/docs/data.json").read_text(encoding="utf-8"))["avatars"]
sz = (SG / "szablon.html").read_text(encoding="utf-8")
css = (SG / "stary.css").read_text(encoding="utf-8") + sz.split("/*STARY_CSS*/", 1)[1].split("</style>", 1)[0].replace("telemark/baner.png", "data:image/png;base64," + b64(SG / "baner.png"))
S = GRA / "node_modules/@fontsource/silkscreen/files"
font = "".join('@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");unicode-range:%s}' % x for x in (
    ("Silkscreen", b64(S / "silkscreen-latin-400-normal.woff2"), "U+0000-00FF,U+2013-2014"),
    ("Telemark Polish", b64(GRA / "src/ui/fonts/telemark-polish.woff2"), "U+0104-0107,U+0118-0119,U+0141-0144,U+015A-015B,U+0179-017C")))
dane = "const WYG=" + (TU / "skocznie.json").read_text(encoding="utf-8") + ",HILLS=%s,AVATARS=%s,REKORDY=%s,BANER='data:image/png;base64,%s';" % (json.dumps(lista, ensure_ascii=False),
    json.dumps({n: av[u] for n, u in uid.items() if u in av}, ensure_ascii=False), json.dumps(T["rekordy"]["wszystkie"], ensure_ascii=False), b64(SG / "baner.png"))
out = (TU / "szablon.html").read_text(encoding="utf-8")
for a, b in (("/*CSS_STRONY*/", css), ("/*CZCIONKI*/", font), ("<!--NARTY-->", (SG / "narty.svg").read_text(encoding="utf-8")), ("/*DANE*/", dane),
             ("/*MAPA*/", (TU / "mapa.js").read_text(encoding="utf-8")), ("/*MAKIETA*/", (TU / "makieta.js").read_text(encoding="utf-8"))):
    assert out.count(a) == 1, a
    out = out.replace(a, b)
(TU / "index.html").write_text(out, encoding="utf-8"); print("index.html", len(out))

"""S5_LIST.xlsx (+ DATA/K##.json) -> kurumlar.json for the Sınav logo panel.

run:  uv run --with openpyxl --with pillow --with numpy python -I make_kurumlar.py [S5 folder]
The panel's "Listeyi yenile" button runs exactly this. Without openpyxl it falls back to DATA/K##.json
(which DATA/sync.py writes from the same Excel). Without pillow the address is split on commas only.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
S5 = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get("SINAV_S5")) or "/Users/abbasamiraslanov/Desktop/mcpvideokurgu/04_projects/S5"
S5 = S5.rstrip("/") + "/"
sys.path.insert(0, S5 + "DATA")

TR_UP = str.maketrans({"i": "İ", "ı": "I"})
def up(t):
    return t.translate(TR_UP).upper()

TYPE = {"Sınav İleri Kurs": "IK", "Sınav Koleji": "KOLEJ", "Sınav Anadolu Liseleri": "AL", "Sınav Anadolu Lisesi": "AL",
        "Sınav Anadolu-Fen Liseleri": "ALF", "Sınav Okulları": "OKUL", "Sınav Ortaokulu": "ORTA", "Sınav İzmir": "KOK"}
FORCE = {"K25": "KOLEJ"}          # Etlik = SINAV KOLEJİ logo (user 2026-12-11)

try:
    import name_line                         # the house branch-line names (two-line campus names included)
    NM = dict(name_line.NM, K09="HORASAN")
except Exception:
    NM = {}
try:
    import adr                               # the house address wrap (Core Sans A 55, 800 px column)
except Exception:
    adr = None

def adr_lines(a):
    if not a:
        return [], 42
    if adr:
        s = 42; L = adr.lines(a, s)
        if len(L) > 3:
            s = 36; L = adr.lines(a, s)
        return L, s
    L = [x.strip() for x in re.split(r"[;,]", a) if x.strip()]
    return L, 42 if len(L) <= 3 else 36

def fix_sk(t):                               # house rule: "Sk." never "Sok."
    return re.sub(r"\bSok\.", "Sk.", t or "")

rows = {}
for f in sorted(os.listdir(S5 + "DATA")):
    if re.fullmatch(r"K\d+\.json", f):
        C = json.load(open(S5 + "DATA/" + f, encoding="utf-8"))
        k = C.get("id") or f[:-5]
        kn = C.get("kurum") or []
        rows[k] = dict(id=k, n1=kn[0] if kn else "", n2=kn[1] if len(kn) > 1 else "", adres=C.get("adres"),
                       tel=C.get("telefon") or [], pasif=bool(C.get("pasif")))
src = "DATA/K##.json"
try:
    import openpyxl
    s = openpyxl.load_workbook(S5 + "S5_LIST.xlsx", data_only=True, read_only=False)["Kurum Listesi"]
    H = {str(c.value).strip(): c.column for c in s[4] if c.value}
    for r in range(5, s.max_row + 1):
        k = s.cell(r, 1).value
        if not k or not re.fullmatch(r"K\d+", str(k)):
            continue
        g = lambda h: s.cell(r, H[h]).value if h in H else None
        o = rows.setdefault(k, dict(id=k, n1="", n2="", adres=None, tel=[], pasif=False))
        if g("Video yazısı 1"): o["n1"] = str(g("Video yazısı 1")).strip()
        if g("Video yazısı 2"): o["n2"] = str(g("Video yazısı 2")).strip()
        if g("Adres"): o["adres"] = str(g("Adres")).strip()
        t = [str(g(f"Telefon {i}")).strip() for i in (1, 2, 3) if g(f"Telefon {i}")]
        if t: o["tel"] = t
        o["pasif"] = str(g("Çalışma durumu") or "").strip().upper() in ("PASİF", "PASIF")
    src = "S5_LIST.xlsx"
except Exception as e:
    print("note: Excel not read (%s), using DATA/K##.json" % e)

out = []
for k in sorted(rows, key=lambda x: int(x[1:])):
    o = rows[k]
    if not o["n1"]:
        continue
    typ = FORCE.get(k) or TYPE.get(o["n2"]) or TYPE.get(o["n1"]) or "KOLEJ"
    name = NM.get(k) or up(o["n1"] if typ != "KOK" else "İzmir")
    L, s = adr_lines(fix_sk(o["adres"]))
    tel = o["tel"]
    out.append(dict(id=k, label="%s %s%s%s" % (k, o["n1"], " (%s)" % o["n2"].replace("Sınav ", "") if o["n2"] else "", "  [PASİF]" if o["pasif"] else ""),
                    type=typ, name=name, adres=L, adres_size=s, tel=tel, tel_size=60 if len(tel) < 3 else 54, pasif=o["pasif"]))
out.sort(key=lambda d: (d["pasif"], int(d["id"][1:])))   # active first
json.dump(dict(source=os.path.basename(str(src)), s5=os.path.basename(S5.rstrip("/")), kurumlar=out), open(os.path.join(HERE, "kurumlar.json"), "w"), ensure_ascii=True, indent=0)
print("kurumlar.json: %d kurum (%d active) from %s" % (len(out), sum(not d["pasif"] for d in out), src))

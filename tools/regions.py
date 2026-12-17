"""Rebuild the offline region tables with Python 3.10+ from public data."""
import json
import zipfile
from pathlib import Path
from urllib.request import urlretrieve

counties = dict(zip(
    "09007 09020 10002 10004 10005 10007 10008 10009 10010 10013 10014 10015 10016 10017 10018 10020 63000 64000 65000 66000 67000 68000".split(),
    "連江縣 金門縣 宜蘭縣 新竹縣 苗栗縣 彰化縣 南投縣 雲林縣 嘉義縣 屏東縣 臺東縣 花蓮縣 澎湖縣 基隆市 新竹市 嘉義市 臺北市 高雄市 新北市 臺中市 臺南市 桃園市".split(),
    strict=True,
))

def source(name, url):
    path = Path(".test-" + name)
    if not path.exists():
        urlretrieve(url, path)
    return path

def output(name, data):
    path = Path("public", name + ".json")
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    print(name, len(data), path.stat().st_size)

def polygon(rings, digits):
    coords = [[round(v, digits) for pt in ring for v in pt[:2]] for ring in rings]
    x, y = coords[0][::2], coords[0][1::2]
    return [min(x), min(y), max(x), max(y), coords]

towns = []
for code, county in counties.items():
    file = source(f"tw-{code}.json", f"https://raw.githubusercontent.com/jason2506/Taiwan.TopoJSON/master/topojson/towns/towns-{code}.json")
    data = json.loads(file.read_text(encoding="utf8"))
    sx, sy = data["transform"]["scale"]
    dx, dy = data["transform"]["translate"]
    arcs = []
    for arc in data["arcs"]:
        x = y = 0
        line = []
        for a, b in arc:
            x += a
            y += b
            line.append((dx + sx*x, dy + sy*y))
        arcs.append(line)
    for g in data["objects"]["map"]["geometries"]:
        parts = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"]
        shapes = []
        for part in parts:
            rings = [[pt for i in ring for pt in (arcs[i] if i >= 0 else arcs[~i][::-1])[:-1]] for ring in part]
            shapes.append(polygon(rings, 5))
        towns.append([county, g["properties"]["name"], shapes])
assert len(towns) == 368
output("towns", towns)

# Keep small islands. Reduce vertices on long country outlines only.
def simplify(line):
    if len(line) < 4:
        return line
    x, y = line[0]
    u, v = line[-1][0]-x, line[-1][1]-y
    if u == v == 0:
        i = len(line)//2
    else:
        d, i = max((abs((a-x)*v-(b-y)*u), i) for i,(a,b) in enumerate(line[1:-1],1))
        if d*d < 0.002**2*(u*u+v*v):
            return [line[0],line[-1]]
    return simplify(line[:i+1])[:-1] + simplify(line[i:])

file = source("countries.json", "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson")
countries = []
for f in json.loads(file.read_text(encoding="utf8"))["features"]:
    code = f["properties"]["ISO_A2_EH"]
    if len(code) != 2 or code == "TW":
        continue
    g = f["geometry"]
    parts = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    for part in parts:
        countries.append([code,polygon([simplify(r) if len(r)>25 else r for r in part],4)])
output("countries", countries)

cities = {}
file = source("cities.zip", "https://download.geonames.org/export/dump/cities5000.zip")
with zipfile.ZipFile(file).open("cities5000.txt") as rows:
    for row in rows:
        f = row.decode().split("\t")
        if f[7] in ("PPLX","PPLH","PPLQ") or f[8] == "TW":
            continue
        cities.setdefault(f[8],[]).append([round(float(f[5]),4),round(float(f[4]),4),f[1],int(f[14])])
output("cities",cities)

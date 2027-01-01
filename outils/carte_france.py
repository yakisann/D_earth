"""Fabrique site/pc/carte-donnees.js : contours de la France, voisins et fleuves en tracés SVG (projection Lambert 93)."""
import json, math, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
L, H = 1000, 980
def lambert(lon, lat):
    e, r = 0.0818191910428158, math.radians
    def iso(p): return math.log(math.tan(math.pi/4 + p/2) * ((1 - e*math.sin(p))/(1 + e*math.sin(p)))**(e/2))
    def gn(p): return 6378137/math.sqrt(1 - (e*math.sin(p))**2)
    p1, p2, p0 = r(44), r(49), r(46.5)
    n = math.log(gn(p2)*math.cos(p2)/(gn(p1)*math.cos(p1)))/(iso(p1) - iso(p2))
    c = gn(p1)*math.cos(p1)/n*math.exp(n*iso(p1))
    ro = c*math.exp(-n*iso(r(lat))); t = n*r(lon - 3)
    return 700000 + ro*math.sin(t), 6600000 + c*math.exp(-n*iso(p0)) - ro*math.cos(t)
X0, Y1, K = 75000, 7135000, 1000/1195000
def pt(lon, lat):
    x, y = lambert(lon, lat); return round((x - X0)*K, 1), round((Y1 - y)*K, 1)
def simple(p, tol):
    if len(p) < 3: return p
    pile, garde = [(0, len(p) - 1)], {0, len(p) - 1}
    while pile:
        a, b = pile.pop(); (x1, y1), (x2, y2) = p[a], p[b]; d = math.hypot(x2-x1, y2-y1); m, mi = 0, None
        for i in range(a+1, b):
            x, y = p[i]; q = abs((y2-y1)*x - (x2-x1)*y + x2*y1 - y2*x1)/d if d else math.hypot(x-x1, y-y1)
            if q > m: m, mi = q, i
        if m > tol: garde.add(mi); pile += [(a, mi), (mi, b)]
    return [p[i] for i in sorted(garde)]
def trace(anneaux, tol=0.35, ferme=True, mini=0):
    s = ''
    for a in anneaux:
        p = simple([pt(*c[:2]) for c in a], tol)
        if len(p) < (4 if ferme else 2): continue
        if mini and max(x for x, _ in p) - min(x for x, _ in p) < mini: continue
        s += 'M' + 'L'.join(f'{x:g} {y:g}' for x, y in p) + ('Z' if ferme else '')
    return s
def polys(g): return [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
lit = lambda n: json.loads((R/'geo'/n).read_text('utf-8'))['features']
dep = []
for f in lit('dep.json'):
    ps = polys(f['geometry']); ext = [a for p in ps for a in p]; gros = max((p[0] for p in ps), key=len)
    pp = [pt(*c[:2]) for c in gros]; a = cx = cy = 0
    for (x1, y1), (x2, y2) in zip(pp, pp[1:]): k = x1*y2 - x2*y1; a += k; cx += (x1+x2)*k; cy += (y1+y2)*k
    dep.append(dict(c=f['properties']['code'], n=f['properties']['nom'], x=round(cx/(3*a)), y=round(cy/(3*a)), d=trace(ext, .0)))
reg = [dict(n=f['properties']['nom'], d=trace([a for p in polys(f['geometry']) for a in p], .0)) for f in lit('reg.json')]
V = 'Spain,United Kingdom,Belgium,Luxembourg,Germany,Switzerland,Italy,Netherlands,Andorra,Monaco,Austria,Ireland,Liechtenstein,Portugal,Denmark,Czechia'.split(',')
voisins = []
for f in lit('pays.json'):
    if f['properties']['ADMIN'] not in V: continue
    an = [p[0] for p in polys(f['geometry']) if any(-9 < c[0] < 14 and 39 < c[1] < 54 for c in p[0])]
    if an: voisins.append(dict(n=f['properties']['NAME_FR'], d=trace(an, .5)))
N = {'Loire', 'Seine', 'Rhône', 'Garonne', 'Rhine', 'Rhein', 'Dordogne', 'Saône', 'Marne', 'Moselle', 'Gironde', 'Rhin'}
fl = ''
for nom in ('fleuves.json', 'fleuves-monde.json'):
    if not (R/'geo'/nom).exists(): continue
    for f in lit(nom):
        if not f['geometry'] or not ({f['properties'].get('name'), f['properties'].get('name_fr')} & N): continue
        g = f['geometry']; ls = [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']
        fl += trace([l for l in ls if any(-5 < c[0] < 8.5 and 42 < c[1] < 51.5 for c in l)], .5, False)
VILLES = dict(paris=(2.3522, 48.8566), lyon=(4.8357, 45.764), marseille=(5.3698, 43.2965), bordeaux=(-.5792, 44.8378), lille=(3.0573, 50.6292), toulouse=(1.4442, 43.6047),
  nantes=(-1.5536, 47.2184), strasbourg=(7.7521, 48.5734), nice=(7.262, 43.7102), rennes=(-1.6778, 48.1173), montpellier=(3.8767, 43.6108), angers=(-.5632, 47.4784), valmont=(2.6, 46.35))
villes = {k: pt(*v) for k, v in VILLES.items()}
s = json.dumps(dict(l=L, h=H, dep=dep, reg=reg, voisins=voisins, fleuves=fl, villes=villes), ensure_ascii=False, separators=(',', ':'))
(R/'site/pc/carte-donnees.js').write_text('/* Fait par outils/carte_france.py. Contours : IGN Admin Express (Licence Ouverte) et Natural Earth (domaine public). */\nwindow.CARTE=' + s + ';\n', 'utf-8')
print(len(s)//1024, 'Ko', len(dep), 'départements', len(voisins), 'voisins', len(fl), 'fleuves', villes)

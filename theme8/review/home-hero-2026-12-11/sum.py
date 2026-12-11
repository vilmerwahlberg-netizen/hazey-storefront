import sys,json
for r in json.load(open(sys.argv[1])):
  g=lambda k,f='x': r[k][f] if r.get(k) else None
  print(f"{r['W']}x{r['H']}@{r.get('dpr')} foto={r.get('photoSrc')} preload={r.get('preloadLink')} hämtat={r['imgs']}")
  print(f"   hero {g('hero','w')}x{g('hero','h')} ({r['hero']['w']/r['hero']['h']:.2f}) img={r['bg']['image'][:40]} pos={r['bg']['pos']}")
  print(f"  left: h1 {g('h1')} lede {g('lede')} tp {g('tp')} act {g('actions')} micro {g('micro')} | bsH2 {g('bsTitle')} card {g('bsCard')}")
  print(f"  y: hdrB {g('header','b')} h1 {g('h1','y')}-{g('h1','b')} lede {g('lede','y')}-{g('lede','b')} tp {g('tp','y')} act {g('actions','y')}-{g('actions','b')} micro {g('micro','y')} heroB {g('hero','b')}")
  print(f"  h1 {r['h1Font']} {r['h1Lines']} rader w{g('h1','w')} | lede {r['ledeFont']} {r['ledeLines']} rader w{g('lede','w')} | copyR {max(g('h1','r') or 0, g('lede','r') or 0, g('actions','r') or 0)}")
  print(f"  cta {[(c['text'],c['h'],c['padL'],c['padR'],c['font'],c['href']) for c in r['cta']]}")
  print(f"  focus {r['focus']} ovf {r['overflowX']} h1s {r['h1Count']} imgs {r['imgs']} kontrast {r.get('contrast')}")

"""Arma la PWA de Nubi a partir del prototipo.
Uso: python3 build.py <prototipo/index.html> <carpeta de salida>
Toma siempre el prototipo más reciente y le agrega la capa de app (src/)."""
import sys, re, shutil, hashlib, os, datetime
src, out = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
html = open(src, encoding='utf-8').read()
css = open(os.path.join(here,'src/app.css'),encoding='utf-8').read()
js = open(os.path.join(here,'src/app.js'),encoding='utf-8').read()
m = re.search(r"const KEY='([^']+)'", html)
game_key = m.group(1) if m else 'nubi-v2'
# Nombre de la app: --nombre X, o el <h1> del prototipo
if '--nombre' in sys.argv: name = sys.argv[sys.argv.index('--nombre')+1]
else:
    h = re.search(r'<h1>([^<]+)</h1>', html); name = h.group(1).strip() if h else 'Nubi'
import unicodedata
code = ''.join(c for c in unicodedata.normalize('NFD', name) if c.isalpha() and ord(c)<128)[:4].upper() or 'APP'
def N(t): return t.replace('Nubi', name).replace('__CODE__', code)
ver = datetime.date.today().strftime('%Y.%m.%d') + '-' + hashlib.sha1((html+css+js).encode()).hexdigest()[:6]
html = re.sub(r'<meta name="claude:[^>]*>\n?', '', html)
html = re.sub(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\n?', '', html)
html = re.sub(r'<link href="https://fonts\.googleapis\.com[^>]*>\n?', '', html)
html = re.sub(r'<title>.*?</title>', '<title>'+name+'</title>', html)
html = html.replace('<meta name="viewport" content="width=device-width,initial-scale=1">', N(
 '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
 '<meta name="description" content="Un compañero de tela que te acompaña a respirar y relajarte unos minutos al día.">\n'
 '<meta name="theme-color" content="#141312">\n'
 '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
 '<meta name="apple-mobile-web-app-title" content="Nubi">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
 '<meta name="robots" content="noindex">\n'
 '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/icon-192.png">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">'))
assert 'manifest.webmanifest' in html, 'no encontré el viewport del prototipo'
html = html.replace('</style>', '</style>\n<style>\n'+css+'</style>', 1)
js = N(js).replace('__VERSION__', ver).replace('__GAME_KEY__', game_key)
i = html.rfind('</body>')
html = html[:i] + '<script>\n' + js + '</script>\n' + html[i:]
os.makedirs(out, exist_ok=True)
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(html)
sw = open(os.path.join(here,'src/sw.js'),encoding='utf-8').read().replace('__VERSION__', ver)
open(os.path.join(out,'sw.js'),'w',encoding='utf-8').write(sw)
open(os.path.join(out,'manifest.webmanifest'),'w',encoding='utf-8').write(N(open(os.path.join(here,'src/manifest.webmanifest'),encoding='utf-8').read()))
for d in ('icons','fonts'):
    shutil.copytree(os.path.join(here,d), os.path.join(out,d), dirs_exist_ok=True)
for f in ('resultados.html','.nojekyll'):
    p=os.path.join(here,'src',f)
    if os.path.exists(p): open(os.path.join(out,f),'w',encoding='utf-8').write(N(open(p,encoding='utf-8').read()))
print('Listo', name, ver, '->', out, '(clave del juego:', game_key+')')

# Genera las ilustraciones de producto de VELA CLUB (pala y bote de pelotas) en SVG.
import base64, math, pathlib
B = pathlib.Path(__file__).parent / 'img'
b64 = lambda f: 'data:image/png;base64,' + base64.b64encode((B / f).read_bytes()).decode()
HOJA_M, HOJA = b64('hoja-marfil.png'), b64('hoja.png')
V, V2, VD, G, G2, M = '#284019', '#3f5f2b', '#18270f', '#C9A24B', '#e6c97f', '#F8F6EC'

def pala():
    cx, cy, rx, ry = 210, 222, 168, 186
    holes = ''
    for j in range(-6, 7):
        for i in range(-6, 7):
            x = cx + i * 23 + (11.5 if j % 2 else 0); y = cy + 6 + j * 22
            if ((x - cx) / 128) ** 2 + ((y - cy - 6) / 146) ** 2 > 1: continue
            col = '#13200b' if x < cx - 4 else '#cfc6a6'
            holes += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5.2" fill="{col}"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 780" role="img" aria-label="Ilustración de la pala VELA Control">
<defs>
 <linearGradient id="gv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#355a22"/><stop offset=".6" stop-color="{V}"/><stop offset="1" stop-color="{VD}"/></linearGradient>
 <linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#e8e1c9"/></linearGradient>
 <linearGradient id="gmarco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f1a09"/><stop offset=".5" stop-color="#2c4520"/><stop offset="1" stop-color="#0f1a09"/></linearGradient>
 <linearGradient id="goro" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a98432"/><stop offset=".5" stop-color="{G2}"/><stop offset="1" stop-color="#a98432"/></linearGradient>
 <radialGradient id="brillo" cx=".3" cy=".22" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <pattern id="grip" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="14" height="14" fill="#f3eedd"/><rect width="14" height="2.2" fill="#d6ceb2"/></pattern>
 <clipPath id="cara"><ellipse cx="{cx}" cy="{cy}" rx="{rx-9}" ry="{ry-9}"/></clipPath>
 <filter id="sombra" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<ellipse cx="214" cy="752" rx="125" ry="13" fill="#000" opacity=".22" filter="url(#sombra)"/>
<!-- puente y mango -->
<path d="M120 372 Q150 430 188 470 L232 470 Q270 430 300 372 L272 360 Q246 420 216 446 L204 446 Q174 420 148 360 Z" fill="url(#gmarco)"/>
<rect x="186" y="462" width="48" height="236" rx="12" fill="url(#grip)"/>
<rect x="186" y="462" width="48" height="236" rx="12" fill="none" stroke="#c9c0a0" stroke-width="1.2"/>
<rect x="182" y="690" width="56" height="30" rx="9" fill="url(#gmarco)"/>
<rect x="182" y="694" width="56" height="5" fill="url(#goro)"/>
<path d="M210 720 C150 760 270 768 214 724" fill="none" stroke="#efe9d4" stroke-width="5" stroke-linecap="round"/>
<!-- cabeza -->
<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#gmarco)"/>
<ellipse cx="{cx}" cy="{cy}" rx="{rx-6}" ry="{ry-6}" fill="none" stroke="url(#goro)" stroke-width="2"/>
<g clip-path="url(#cara)">
 <rect x="0" y="0" width="420" height="440" fill="url(#gm)"/>
 <path d="M0 0 H205 C190 120 232 300 196 440 H0 Z" fill="url(#gv)"/>
 <path d="M205 0 C190 120 232 300 196 440" fill="none" stroke="{G}" stroke-width="2.4"/>
 {holes}
 <ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#brillo)"/>
</g>
<image href="{HOJA_M}" x="118" y="292" width="34" height="38" opacity=".95"/>
<text x="268" y="330" font-family="Georgia,serif" font-size="18" letter-spacing="4" fill="{V}" text-anchor="middle">VELA</text>
<text x="210" y="27" font-family="Georgia,serif" font-size="13" letter-spacing="3" fill="{G2}" text-anchor="middle">N.º 007 / 100</text>
</svg>'''

def bote():
    x0, x1, top, bot = 128, 292, 118, 668
    w = x1 - x0; cxm = (x0 + x1) / 2
    def bola(cx, cy, r, rot):
        return f'''<g transform="rotate({rot} {cx} {cy})"><circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#gb)"/>
<path d="M{cx-r*.95} {cy-r*.25} C{cx-r*.35} {cy+r*.15} {cx-r*.35} {cy+r*.65} {cx-r*.62} {cy+r*.78}" fill="none" stroke="#fffbe0" stroke-width="{r*.09:.1f}" stroke-linecap="round"/>
<path d="M{cx+r*.95} {cy+r*.25} C{cx+r*.35} {cy-r*.15} {cx+r*.35} {cy-r*.65} {cx+r*.62} {cy-r*.78}" fill="none" stroke="#fffbe0" stroke-width="{r*.09:.1f}" stroke-linecap="round"/>
<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#gbb)"/></g>'''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 780" role="img" aria-label="Ilustración del bote de pelotas VELA CLUB">
<defs>
 <linearGradient id="gc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f1a09"/><stop offset=".22" stop-color="{V2}"/><stop offset=".42" stop-color="#4f7337"/><stop offset=".7" stop-color="{V}"/><stop offset="1" stop-color="#0f1a09"/></linearGradient>
 <linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfc7aa"/><stop offset=".35" stop-color="#fffdf4"/><stop offset=".7" stop-color="{M}"/><stop offset="1" stop-color="#bdb595"/></linearGradient>
 <linearGradient id="go" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a22"/><stop offset=".35" stop-color="{G2}"/><stop offset=".6" stop-color="{G}"/><stop offset="1" stop-color="#7a5d1c"/></linearGradient>
 <radialGradient id="gb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f4ff7a"/><stop offset=".55" stop-color="#d6e83a"/><stop offset="1" stop-color="#9aa816"/></radialGradient>
 <radialGradient id="gbb" cx=".3" cy=".25" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <filter id="sombra" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<ellipse cx="226" cy="712" rx="150" ry="14" fill="#000" opacity=".22" filter="url(#sombra)"/>
<!-- cuerpo -->
<rect x="{x0}" y="{top+20}" width="{w}" height="{bot-top-20}" fill="url(#gc)"/>
<ellipse cx="{cxm}" cy="{bot}" rx="{w/2}" ry="16" fill="url(#gc)"/>
<rect x="{x0}" y="{bot-24}" width="{w}" height="10" fill="url(#go)" opacity=".9"/>
<!-- etiqueta marfil -->
<rect x="{x0}" y="300" width="{w}" height="230" fill="url(#gl)"/>
<rect x="{x0}" y="300" width="{w}" height="4" fill="url(#go)"/><rect x="{x0}" y="526" width="{w}" height="4" fill="url(#go)"/>
<image href="{HOJA}" x="{cxm-22}" y="322" width="44" height="49"/>
<text x="{cxm}" y="402" font-family="Georgia,serif" font-size="25" letter-spacing="7" fill="{V}" text-anchor="middle">VELA</text>
<text x="{cxm}" y="428" font-family="Georgia,serif" font-size="14" letter-spacing="6" fill="{V}" text-anchor="middle">CLUB</text>
<line x1="{cxm-30}" y1="444" x2="{cxm+30}" y2="444" stroke="{G}" stroke-width="1.5"/>
<text x="{cxm}" y="466" font-family="Arial,sans-serif" font-size="10.5" letter-spacing="2.5" fill="#3b4a2c" text-anchor="middle">PELOTAS DE PÁDEL</text>
<text x="{cxm}" y="484" font-family="Arial,sans-serif" font-size="10.5" letter-spacing="2.5" fill="#3b4a2c" text-anchor="middle">3 UNIDADES</text>
<text x="{cxm}" y="510" font-family="Georgia,serif" font-style="italic" font-size="14" fill="#8a6a1f" text-anchor="middle">José · socio n.º 007</text>
<text x="{cxm}" y="230" font-family="Georgia,serif" font-style="italic" font-size="17" fill="{G2}" text-anchor="middle">Juega con</text>
<text x="{cxm}" y="252" font-family="Georgia,serif" font-style="italic" font-size="17" fill="{G2}" text-anchor="middle">la cabeza.</text>
<!-- brillo vertical -->
<rect x="{x0+38}" y="{top+30}" width="14" height="{bot-top-50}" fill="#fff" opacity=".12"/>
<!-- tapa -->
<rect x="{x0-4}" y="{top}" width="{w+8}" height="30" rx="4" fill="url(#go)"/>
<ellipse cx="{cxm}" cy="{top}" rx="{w/2+4}" ry="15" fill="#e8cf8c"/>
<ellipse cx="{cxm}" cy="{top}" rx="{w/2-10}" ry="10" fill="#c9a24b"/>
<rect x="{x0-4}" y="{top+26}" width="{w+8}" height="4" fill="#6e531a" opacity=".6"/>
<!-- pelotas -->
{bola(318, 640, 44, 20)}{bola(352, 566, 40, -30)}
</svg>'''

(B / 'pala.svg').write_text(pala(), encoding='utf-8')
(B / 'bote.svg').write_text(bote(), encoding='utf-8')
print('ok')

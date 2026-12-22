"""Genera los logos de producto que faltaban (Content, Ads, Track, Software, One) con el mismo
estilo acrílico de producto-sites/crm/ecommerce.svg (baldosa con degradé, dos láminas y glifo blanco).
Uso: python3 scripts/condor/herramientas/iconos-productos.py  (escribe en public/condor/marca/)."""
import re, pathlib
M = pathlib.Path(__file__).resolve().parents[3] / "public/condor/marca"
base = (M / "producto-crm.svg").read_text()
iso = re.search(r'd="([^"]+)"', (M / "condor-isotipo-blanco.svg").read_text()).group(1)
B = 'fill="url(#P-blanco)"'
S = 'fill="none" stroke="url(#P-blanco)" stroke-linecap="round" stroke-linejoin="round"'
GLIFOS = {
  "content": f'<path {B} fill-rule="evenodd" d="M60 44h136a28 28 0 0 1 28 28v112a28 28 0 0 1-28 28H60a28 28 0 0 1-28-28V72a28 28 0 0 1 28-28ZM106 88v80l66-40Z"/>',
  "ads": f'<path {B} d="M44 100h44l92-52a8 8 0 0 1 12 7v146a8 8 0 0 1-12 7l-92-52H44a20 20 0 0 1-20-20v-16a20 20 0 0 1 20-20Z"/><path {B} d="M84 162h34l14 46a8 8 0 0 1-8 10h-18a8 8 0 0 1-8-6Z"/><path {S} stroke-width="16" d="M214 104a36 36 0 0 1 0 48"/>',
  "servers": f'<path {B} fill-rule="evenodd" d="M48 34h160a16 16 0 0 1 16 16v32a16 16 0 0 1-16 16H48a16 16 0 0 1-16-16V50a16 16 0 0 1 16-16Zm12 22v20h20V56Zm34 0v20h20V56ZM48 112h160a16 16 0 0 1 16 16v32a16 16 0 0 1-16 16H48a16 16 0 0 1-16-16v-32a16 16 0 0 1 16-16Zm12 22v20h20v-20Zm34 0v20h20v-20ZM118 176h20v22h34a10 10 0 0 1 0 20H84a10 10 0 0 1 0-20h34Z"/>',
  "computers": f'<path {B} fill-rule="evenodd" d="M46 44h164a18 18 0 0 1 18 18v98a18 18 0 0 1-18 18h-62l6 22h18a10 10 0 0 1 0 20H84a10 10 0 0 1 0-20h18l6-22H46a18 18 0 0 1-18-18V62a18 18 0 0 1 18-18Zm4 22v70h156V66Z"/>',
  "office": f'<path {B} fill-rule="evenodd" d="M60 32h84a14 14 0 0 1 14 14v50h42a14 14 0 0 1 14 14v98h8a9 9 0 0 1 0 18H34a9 9 0 0 1 0-18h12V46a14 14 0 0 1 14-14Zm14 28v20h20V60Zm36 0v20h20V60ZM74 98v20h20V98Zm36 0v20h20V98Zm-36 38v20h20v-20Zm36 0v20h20v-20Zm-20 42v30h24v-30Zm88-56v18h18v-18Zm0 36v18h18v-18Z"/>',
  "arm": f'<path {B} d="M56 40h30a14 14 0 0 1 14 14v148a14 14 0 0 1-14 14H56a14 14 0 0 1-14-14V54a14 14 0 0 1 14-14Zm57 14a14 14 0 0 1 14-14h20a14 14 0 0 1 14 14v84a14 14 0 0 1-14 14h-20a14 14 0 0 1-14-14Z"/><path {B} d="M200 96c3 26 10 33 36 36-26 3-33 10-36 36-3-26-10-33-36-36 26-3 33-10 36-36Z"/>',
  "software": f'<path {S} stroke-width="24" d="M92 76 40 128l52 52M164 76l52 52-52 52"/><path {S} stroke-width="22" d="M142 56 114 200"/>',
  "one": f'<g transform="translate(6 14) scale(0.9)"><path {B} fill-rule="evenodd" d="{iso}"/></g>',
}
COLORES = {
  "content": ("#FF9A6B", "#F2416B", "#D3265A", "#8E1240", "#FFC36B", "#9B1747", "#FFEDE6", "#5C0A26"),
  "ads": ("#FFD35C", "#FF8A00", "#F06A00", "#A33E00", "#FFE07A", "#A34400", "#FFF6E0", "#5C2600"),
  "servers": ("#B7A4FF", "#6A45EE", "#4526B4", "#21106A", "#7FD0FF", "#281579", "#F1ECFF", "#150A47"),
  "computers": ("#DDF277", "#8DB51A", "#567512", "#2A3B07", "#F4FF9C", "#334609", "#F9FFE3", "#1B2604"),
  "office": ("#FFD6A8", "#C98242", "#8C4F22", "#4A2710", "#FFE3BD", "#5A3015", "#FFF4E6", "#2F1808"),
  "arm": ("#7BEBC6", "#14A58C", "#0C7466", "#06403A", "#C8F27A", "#0A4F47", "#E9FFF7", "#03302B"),
  "software": ("#6B7385", "#22252E", "#2E323D", "#111318", "#8C96AA", "#15171D", "#EEF1F6", "#000000"),
  "one": ("#2F6BFF", "#0A1E7A", "#0B2FB0", "#05124D", "#5C92FF", "#061A66", "#E8F0FF", "#020C33"),
}
ORIG = ["#3ADCEB", "#0A86D6", "#0B63C8", "#073A85", "#2FE3A6", "#0A3F86", "#E4FBFF", "#06295C"]
for clave, cols in COLORES.items():
  s = base.replace("p-track", f"p-{clave}").replace('aria-label="condor crm"', f'aria-label="condor {clave}"')
  for a, b in zip(ORIG, cols): s = s.replace(a, b)
  s = re.sub(r'(<g class="glifo"[^>]*>).*?(</g>\s*</svg>)', lambda m: m.group(1) + GLIFOS[clave].replace("P-blanco", f"p-{clave}-blanco") + "</g></svg>", s, flags=re.S)
  # el glifo cerraba con </g></g></svg>: dejar un solo cierre del grupo
  (M / f"producto-{clave}.svg").write_text(s)
(M / "producto-track.svg").write_text(base.replace('aria-label="condor crm"', 'aria-label="condor track"'))
print("ok")

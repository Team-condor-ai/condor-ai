"""Versiones livianas (.webp a 800 y 1600 px) de las fotos grandes del sitio. Requiere Pillow.
   python3 scripts/condor/herramientas/livianas.py   (desde apps/web-v2)
   El sitio las usa solo si existen; el .jpg original queda para compartir en redes."""
import glob, os
from PIL import Image
P = "public/condor/one/"
for f in glob.glob(P + "blog/*.jpg") + glob.glob(P + "casos/*.jpg") + glob.glob(P + "sites/*.jpg") + glob.glob(P + "img/ads/*.jpg") + glob.glob(P + "img/lumina/*.jpg") + glob.glob(P + "app/*.jpg") + glob.glob(P + "linea/*.jpg"):
    if "-largo" in f: continue
    im = Image.open(f).convert("RGB")
    for w in (800, 1600):
        d = f[:-4] + f"-{w}.webp"
        if os.path.exists(d) and os.path.getmtime(d) > os.path.getmtime(f): continue
        r = min(1, w / im.width)
        im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS).save(d, "WEBP", quality=78, method=6)

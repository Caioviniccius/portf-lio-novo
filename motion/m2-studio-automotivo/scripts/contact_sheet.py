"""Monta uma prancha com os styleframes. Uso: python3 scripts/contact_sheet.py <dir> <saida.jpg> [colunas]"""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
files = sorted(glob.glob(os.path.join(d, "*.png")))
ims = [Image.open(f).convert("RGB") for f in files]
w, h = 432, 768
rows = (len(ims) + cols - 1) // cols
pad = 16
sheet = Image.new("RGB", (cols * (w + pad) + pad, rows * (h + pad + 30) + pad), (24, 24, 24))
dr = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, files)):
    im = im.resize((w, h), Image.LANCZOS)
    x = pad + (i % cols) * (w + pad); y = pad + (i // cols) * (h + pad + 30)
    sheet.paste(im, (x, y))
    dr.text((x, y + h + 6), os.path.basename(f)[:-4], fill=(200, 200, 200))
sheet.save(out, quality=90)

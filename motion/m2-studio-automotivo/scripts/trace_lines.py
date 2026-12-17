"""Gera o traço (line art) de um recorte RGBA: contorno externo + linhas internas de destaque.
Uso: python3 scripts/trace_lines.py public/higgsfield/car_hero_profile_cut.png src/generated/carLines.json
"""
import sys, json
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
max_inner = int(sys.argv[3]) if len(sys.argv) > 3 else 36
im = cv2.imread(src, cv2.IMREAD_UNCHANGED)
h, w = im.shape[:2]
alpha = im[:, :, 3]
mask = (alpha > 128).astype(np.uint8) * 255

def to_d(cnt, closed):
    pts = cnt.reshape(-1, 2)
    d = "M " + " L ".join(f"{x} {y}" for x, y in pts)
    return d + (" Z" if closed else "")

paths = []
outer, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
outer = max(outer, key=cv2.contourArea)
paths.append({"d": to_d(cv2.approxPolyDP(outer, 1.5, True), True), "kind": "outer"})

gray = cv2.cvtColor(im[:, :, :3], cv2.COLOR_BGR2GRAY)
gray = cv2.GaussianBlur(gray, (0, 0), 2.2)
edges = cv2.Canny(gray, 40, 110)
inner_mask = cv2.erode(mask, np.ones((25, 25), np.uint8))
edges = cv2.bitwise_and(edges, inner_mask)
edges = cv2.dilate(edges, np.ones((2, 2), np.uint8))
cnts, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
cnts = [c for c in cnts if cv2.arcLength(c, False) > w * 0.05]
cnts.sort(key=lambda c: -cv2.arcLength(c, False))
for c in cnts[:max_inner]:
    # contorno de uma linha fina dá ida-e-volta: fica com a primeira metade
    half = c[: max(2, len(c) // 2)]
    paths.append({"d": to_d(cv2.approxPolyDP(half, 2.0, False), False), "kind": "inner"})

json.dump({"w": w, "h": h, "paths": paths}, open(out, "w"))
print(out, w, h, len(paths), "paths")

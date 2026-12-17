// M2 Studio Automotivo — Reels 32,4 s. Função pura do tempo: window.seek(t) pinta o quadro t.
// Tempo em beats (u) no grid de beats.json (100 bpm, 1 beat = 0,6 s). Plano: docs/shotlist.md.
// Vídeo real do local: assets/clips/<clipe>/NNNN.jpg (tools/prep_clips.py), 30 fps, sem marca d'água.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, SPRING, wobble, font, layout, glyph, rrect, bump, TAU } = M;

// ---------------------------------------------------------------- marca
// Cores da logo: preto, dourado (única cor de destaque) e o cromado do letreiro.
const C = {
  bg: '#0A0908', gold: '#F5B800', goldHi: '#FFD95A', goldDeep: '#D08A00',
  white: '#F5F3EE', mute: '#C9C4B8', ink: '#0A0908',
};
const DISPLAY = 'Display', UI = 'UI';
const S = FORMAT.safe;                       // 72,250 .. 1008,1490 no 9x16
const X0 = S.x;                              // margem esquerda do texto

// ---------------------------------------------------------------- roteiro (beats)
// Cada acento visual tem um som (scripts/sfx.mjs). Os grandes (drop, cartões, logo) já estão na trilha.
const HITS = [
  [4.8, 'NÍVEL bate', 'thud', { gain: 0.32, pitch: 70, to: 45 }],
  [12.3, 'selo Campo Formoso', 'tick', { gain: 0.14 }],
  [16.35, 'item lavagem rotativa', 'click', { gain: 0.12 }],
  [19.85, 'item lavagem de motor', 'click', { gain: 0.12 }],
  [21.85, 'item lavagem de chassi', 'click', { gain: 0.12 }],
  [22.85, 'item limpeza premium', 'click', { gain: 0.12 }],
  [24.3, 'item polimento técnico', 'click', { gain: 0.12 }],
  [25.25, 'item polimento comercial', 'click', { gain: 0.12 }],
  [27.2, 'item vitrificação pintura', 'click', { gain: 0.12 }],
  [28.6, 'item vitrificação plásticos', 'click', { gain: 0.12 }],
  [30.1, 'item farol', 'click', { gain: 0.12 }],
  [28.5, 'brilho na lataria', 'whoosh', { gain: 0.09, len: 0.5, from: 1200, to: 5200 }],
  [32.6, 'item higienização interna', 'click', { gain: 0.12 }],
  [35.5, 'item ar-condicionado', 'click', { gain: 0.12 }],
  [37.4, 'item bancos de couro', 'click', { gain: 0.12 }],
  [38.7, 'item vidros', 'click', { gain: 0.12 }],
  [40.6, 'botão WhatsApp', 'pop', { gain: 0.2, pitch: 'E5' }],
  [46, 'contato WhatsApp', 'tick', { gain: 0.14 }],
  [46.5, 'contato Instagram', 'tick', { gain: 0.12 }],
  [47, 'contato cidade', 'tick', { gain: 0.12 }],
];

// Tomadas: clipe, beats [u0, u1), início no clipe (s), velocidade, zoom (início, fim), foco.
// A tomada também é desenhada um pouco antes/depois durante as transições (os quadros ficam presos nas pontas).
const SHOTS = [
  { clip: 'grille', u0: 0, u1: 4, src: 0.2, speed: 0.54, z: [1.16, 1.04], fx: 0.5, fy: 0.42 },
  { clip: 'grilleZoom', u0: 4, u1: 8, src: 0, speed: 0.55, z: [1.04, 1.16], fx: 0.5, fy: 0.45 },
  { clip: 'facade', u0: 8, u1: 11, src: 0, speed: 0.95, z: [1.0, 1.12], fx: 0.5, fy: 0.35 },
  { clip: 'ceiling', u0: 11, u1: 14, src: 0, speed: 0.98, z: [1.2, 1.13], fx: 0.0, fy: 0.4 },  // canto direito (marca removida) fora do quadro
  { clip: 'bay', u0: 14, u1: 16, src: 1.7, speed: 1, z: [1.0, 1.08], fx: 0.5, fy: 0.5 },
  { clip: 'floor', u0: 16, u1: 19.5, src: 0.65, speed: 0.75, z: [1.12, 1.02], fx: 0.5, fy: 0.5 },
  { clip: 'shelf', u0: 19.5, u1: 21.5, src: 0, speed: 1, z: [1.02, 1.1], fx: 0.6, fy: 0.5 },
  { clip: 'ceiling2', u0: 21.5, u1: 24, src: 0, speed: 1, z: [1.1, 1.0], fx: 0.5, fy: 0.4 },
  { clip: 'polishWide', u0: 24, u1: 26, src: 0, speed: 1, z: [1.0, 1.08], fx: 0.35, fy: 0.55 },
  { clip: 'polishClose', u0: 26, u1: 28.5, src: 0.733, speed: 1, z: [1.12, 1.02], fx: 0.5, fy: 0.5 },
  { clip: 'side', u0: 28.5, u1: 30.5, src: 0, speed: 1, z: [1.02, 1.1], fx: 0.45, fy: 0.55 },
  { clip: 'rear', u0: 30.5, u1: 32, src: 0.4, speed: 1, z: [1.1, 1.02], fx: 0.5, fy: 0.5 },
  { clip: 'windshield', u0: 32, u1: 34.2, src: 0, speed: 0.98, z: [1.02, 1.1], fx: 0.5, fy: 0.45 },
  { clip: 'sideWindow', u0: 34.2, u1: 36.4, src: 0, speed: 1, z: [1.1, 1.02], fx: 0.5, fy: 0.5 },
  { clip: 'worker', u0: 36.4, u1: 38.6, src: 0, speed: 0.98, z: [1.0, 1.08], fx: 0.5, fy: 0.5 },
  { clip: 'front', u0: 38.6, u1: 40, src: 0.2, speed: 1, z: [1.08, 1.0], fx: 0.5, fy: 0.55 },
  { clip: 'team', u0: 40, u1: 44, src: 0.25, speed: 1, z: [1.06, 1.0], fx: 0.5, fy: 0.5 },
];
// Como cada corte entra: 'hex' (colmeia de luz), 'bar' (faixa dourada inclinada), 'whip' (empurra de lado),
// 'rise' (sobe para as luzes). O quadro no beat do corte já mostra a imagem nova.
const CUTS = {
  4: { kind: 'whip', dir: 1, len: 0.35 },
  8: { kind: 'hex', len: 1.0 },
  11: { kind: 'whip', dir: -1, len: 0.3 },
  14: { kind: 'whip', dir: 1, len: 0.3 },
  16: { kind: 'bar', dir: 1, len: 0.55 },
  19.5: { kind: 'whip', dir: -1, len: 0.3 },
  21.5: { kind: 'whip', dir: 1, len: 0.3 },
  24: { kind: 'bar', dir: -1, len: 0.55 },
  26: { kind: 'whip', dir: 1, len: 0.3 },
  28.5: { kind: 'whip', dir: -1, len: 0.3 },
  30.5: { kind: 'whip', dir: 1, len: 0.3 },
  32: { kind: 'bar', dir: 1, len: 0.75, vertical: true },
  34.2: { kind: 'whip', dir: -1, len: 0.3 },
  36.4: { kind: 'whip', dir: 1, len: 0.3 },
  38.6: { kind: 'whip', dir: -1, len: 0.3 },
  40: { kind: 'hex', len: 0.9 },
};

// Capítulos de serviço: os 13 serviços exatamente como na arte da M2, cada item entra quando é falado.
const CHAPTERS = [
  {
    u0: 16, u1: 24, n: '01', title: ['LAVAGEM'],
    items: [
      [16.3, 'Lavagem Rotativa', 'Motos e carros P, M e G\nCom e sem cera de proteção'],
      [19.8, 'Lavagem de Motor'],
      [21.8, 'Lavagem de Chassi'],
      [22.8, 'Limpeza Premium', 'Carros P, M e G'],
    ],
  },
  {
    u0: 24, u1: 32, n: '02', title: ['POLIMENTO', '& VITRIFICAÇÃO'],
    items: [
      [24.25, 'Polimento Técnico'],
      [25.2, 'Polimento Comercial M2 60%'],
      [27.15, 'Vitrificação da Pintura'],
      [28.55, 'Vitrificação dos Plásticos'],
      [30.05, 'Polimento e Vitrificação de Farol'],
    ],
  },
  {
    u0: 32, u1: 40, n: '03', title: ['HIGIENIZAÇÃO'],
    items: [
      [32.55, 'Higienização Interna Completa'],
      [35.45, 'Higienização do Ar-Condicionado'],
      [37.35, 'Higienização e Hidratação de Bancos em Couro'],
      [38.65, 'Limpeza Técnica dos Vidros'],
    ],
  },
];

const PHONE = '(74) 8851-1001';
const IG = '@m2.studioautomotivo';
const CITY = 'Campo Formoso · BA';

// ---------------------------------------------------------------- quadros de vídeo
let CLIPINFO = {};
let COLLECT = null;                          // durante a coleta, guarda os quadros pedidos
const CACHE = new Map();                     // 'clipe/idx' -> Image decodificada (LRU)
const MAXCACHE = 56;
const key = (c, i) => `${c}/${i}`;
function frameImg(clip, i) {
  const n = CLIPINFO[clip].n;
  i = Math.max(0, Math.min(n - 1, i));
  const k = key(clip, i);
  if (COLLECT) COLLECT.add(k);
  const im = CACHE.get(k);
  if (im) { CACHE.delete(k); CACHE.set(k, im); }  // LRU: mais recente no fim
  return im || null;
}
async function loadFrames(keys) {
  await Promise.all([...keys].filter((k) => !CACHE.has(k)).map(async (k) => {
    const [c, i] = k.split('/');
    const im = new Image();
    im.src = `assets/clips/${c}/${String(i).padStart(4, '0')}.jpg`;
    try { await im.decode(); CACHE.set(k, im); } catch { console.error('quadro faltando', k); }
  }));
  while (CACHE.size > MAXCACHE) {
    const oldest = CACHE.keys().next().value;
    if (keys.has(oldest)) break;
    CACHE.delete(oldest);
  }
}

// Desenha a tomada sh no tempo u (beats), cobrindo a caixa, com zoom em escala log e mistura de
// quadros quando a velocidade é menor que 1 (câmera lenta sem trancos).
// alpha < 1 nas tomadas recortadas por cima de outra: o Chromium descarta tudo o que já foi desenhado
// quando um drawImage opaco "cobre" a tela pela caixa do recorte (recorte girado = caixa da tela inteira).
function drawShot(ctx, sh, u, { x = 0, y = 0, w = W, h = H, extraZoom = 1, dx = 0, dy = 0, alpha = 1 } = {}) {
  const info = CLIPINFO[sh.clip];
  const fps = info.fps;
  const sec = sh.src + (u - sh.u0) * M.GRID.period * sh.speed;
  const f = sec * fps;
  const i0 = Math.floor(f), fr = f - i0;
  const A = frameImg(sh.clip, i0);
  const B = sh.speed < 0.95 && fr > 0.02 ? frameImg(sh.clip, i0 + 1) : null;
  if (!A) return;
  const p = clamp((u - sh.u0) / (sh.u1 - sh.u0), -0.3, 1.3);
  const z = sh.z[0] * (sh.z[1] / sh.z[0]) ** p * extraZoom;
  const s = Math.max(w / A.width, h / A.height) * z;
  const dw = A.width * s, dh = A.height * s;
  const px = x + (w - dw) * sh.fx + dx, py = y + (h - dh) * sh.fy + dy;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha *= alpha;
  ctx.drawImage(A, px, py, dw, dh);
  if (B) { ctx.globalAlpha = fr * alpha; ctx.drawImage(B, px, py, dw, dh); }
  ctx.restore();
}

const shotAt = (u) => SHOTS.find((s) => u >= s.u0 && u < s.u1) || SHOTS[SHOTS.length - 1];
const prevShot = (sh) => SHOTS[SHOTS.indexOf(sh) - 1];

// ---------------------------------------------------------------- desenho: utilidades
function chromeGrad(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.38, '#E9EDF0'); g.addColorStop(0.56, '#9EA6AE');
  g.addColorStop(0.64, '#F4F6F8'); g.addColorStop(1, '#B4BBC2');
  return g;
}
function goldGrad(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, '#FFE893'); g.addColorStop(0.45, C.gold); g.addColorStop(0.75, '#E9A400'); g.addColorStop(1, '#FFD24A');
  return g;
}
function hexPath(ctx, cx, cy, r, rot = 0) {
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = rot + (k * TAU) / 6;
    const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
    k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
// Grade de hexágonos (topo plano) cobrindo a tela; cb(cx, cy, col, row).
function hexGrid(r, cb, pad = 1) {
  const dx = 1.5 * r, dy = Math.sqrt(3) * r;
  for (let c = -pad; c * dx < W + r * pad * 2; c++) {
    for (let rw = -pad; rw * dy < H + r * pad * 2; rw++) {
      cb(c * dx, rw * dy + (c & 1 ? dy / 2 : 0), c, rw);
    }
  }
}
// Sombra escura em degradê para leitura do texto (sem molduras).
function shade(ctx, y0, y1, a0, a1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `rgba(10,9,8,${a0})`); g.addColorStop(1, `rgba(10,9,8,${a1})`);
  ctx.fillStyle = g; ctx.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  // o degradê continua no tom final até a borda (sem faixa clara no pé ou no topo)
  ctx.fillStyle = `rgba(10,9,8,${a1})`;
  if (y1 > y0 && y1 < H) ctx.fillRect(0, y1, W, H - y1);
  if (y1 < y0 && y1 > 0) ctx.fillRect(0, 0, W, y1);
}

// Palavra com letras em mola: cada letra sobe do recorte com inclinação, em sequência.
function slamWord(ctx, str, x, base, size, u, u0, fillFn, { weight = 800, track = -0.02, stagger = 0.035, cfg = SPRING.snappy, exit = null, rise = 0.9 } = {}) {
  const f = font(size, weight, DISPLAY);
  const L = layout(ctx, str, f, track * size);
  const fill = fillFn(ctx, -size * 0.74, size * 0.02);
  L.glyphs.forEach((g, j) => {
    const k = springU(u, u0 + j * stagger, cfg);
    if (k <= 0.001) return;
    let off = (1 - k) * size * rise, sk = (1 - k) * 0.35;
    let alpha = 1;
    if (exit) {
      const e = E.inBack(prog(u, exit[0] + j * 0.02, exit[1] + j * 0.02), 1.6);
      off -= e * size * 1.3; sk -= e * 0.3; alpha = 1 - prog(u, exit[0] + 0.15 + j * 0.02, exit[1] + j * 0.02);
      if (alpha <= 0) return;
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 40, base - size * 1.05, L.width + 240, size * 1.22); ctx.clip();
    ctx.globalAlpha = alpha;
    glyph(ctx, g.ch, x + g.cx, base + off, f, fill, 1, 1, 0, sk);
    ctx.restore();
  });
  return L.width;
}
function fitDisplay(ctx, str, max, maxW, weight = 800, track = -0.02) {
  const w100 = layout(ctx, str, font(100, weight, DISPLAY), track * 100).width;
  return Math.min(max, Math.floor((100 * maxW) / w100));
}
function uiText(ctx, str, x, y, size, weight, color, { track = 0, align = 'left', alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font(size, weight, UI); ctx.fillStyle = color; ctx.textAlign = align;
  ctx.letterSpacing = `${track}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}
function wrap(ctx, str, f, maxW) {
  ctx.font = f;
  const words = str.split(' '), lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

// Ícones em vetor (sem depender de glifos da fonte).
function iconCheckHex(ctx, cx, cy, r, k) {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(k, k);
  hexPath(ctx, 0, 0, r, Math.PI / 6);
  ctx.fillStyle = goldGrad(ctx, -r, r); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const d = clamp((k - 0.4) / 0.6);
  ctx.beginPath();
  const pts = [[-0.42, 0.02], [-0.12, 0.32], [0.45, -0.3]];
  ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
  const seg1 = clamp(d * 2), seg2 = clamp(d * 2 - 1);
  ctx.lineTo(lerp(pts[0][0], pts[1][0], seg1) * r, lerp(pts[0][1], pts[1][1], seg1) * r);
  if (seg2 > 0) ctx.lineTo(lerp(pts[1][0], pts[2][0], seg2) * r, lerp(pts[1][1], pts[2][1], seg2) * r);
  ctx.stroke();
  ctx.restore();
}
function iconWhatsApp(ctx, cx, cy, r, color, bg) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -r * 0.04, r * 0.86, 0, TAU);
  ctx.moveTo(-r * 0.62, r * 0.5); ctx.lineTo(-r * 0.9, r * 0.95); ctx.lineTo(-r * 0.3, r * 0.76); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.arc(0, -r * 0.04, r * 0.68, 0, TAU); ctx.fill();
  // fone
  ctx.fillStyle = color;
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, -r * 0.24, r * 0.15, r * 0.24, -0.6, 0, TAU);
  ctx.ellipse(r * 0.26, r * 0.2, r * 0.15, r * 0.24, -0.95, 0, TAU);
  ctx.fill();
  ctx.lineWidth = r * 0.2; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.moveTo(-r * 0.24, -r * 0.1); ctx.quadraticCurveTo(-r * 0.12, r * 0.18, r * 0.12, r * 0.24); ctx.stroke();
  ctx.restore();
}
function iconInstagram(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = r * 0.17;
  rrect(ctx, cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6, r * 0.45); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.38, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + r * 0.44, cy - r * 0.44, r * 0.11, 0, TAU); ctx.fill();
  ctx.restore();
}
function iconPin(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.25, r * 0.62, Math.PI * 0.85, Math.PI * 0.15);
  ctx.lineTo(cx, cy + r * 0.85); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.27, r * 0.24, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- fundo: vídeo + transições
// Cortes estruturais (colmeia e faixa): a cena antiga inteira (vídeo + textos) fica por baixo e a tomada
// nova entra por cima, recortada; a faixa/colmeia de luz vem por último, sem sombra por cima.
// Cortes 'whip' (dentro de uma mesma cena): só o vídeo empurra de lado; os textos ficam parados.
function cutState(u) {
  const sh = shotAt(u);
  const nxt = SHOTS[SHOTS.indexOf(sh) + 1];
  const cut = nxt && CUTS[nxt.u0];
  if (cut && u > nxt.u0 - cut.len) return { sh, nxt, cut, p: prog(u, nxt.u0 - cut.len, nxt.u0) };
  return { sh, nxt, cut: null, p: 0 };
}

function drawFootage(ctx, u) {
  const { sh, nxt, cut, p } = cutState(u);
  if (cut && cut.kind === 'whip') { whip(ctx, cut, p, sh, nxt, u); return; }
  if (cut) { drawShot(ctx, sh, u, { extraZoom: 1 + (cut.kind === 'hex' ? 0.05 : 0.06) * E.inOutCubic(p) }); return; }
  // depois de um corte, um pequeno assentamento (o quadro "pousa")
  const c = CUTS[sh.u0];
  let ez = 1;
  if (c && c.kind === 'whip') ez = 1 + 0.035 * (1 - springU(u, sh.u0, SPRING.snappy));
  drawShot(ctx, sh, u, { extraZoom: ez });
}

function whip(ctx, cut, p, A, B, u) {
  // empurra de lado: A sai, B entra, as duas na tela; a velocidade faz o borrão (motion blur)
  const e = E.inOutCubic(p);
  const d = cut.dir * W;
  drawShot(ctx, A, u, { dx: -d * e });
  drawShot(ctx, B, u, { dx: d * (1 - e) });
  // fresta dourada fina entre as duas
  const xe = cut.dir > 0 ? W * (1 - e) : W * e;
  ctx.fillStyle = C.gold; ctx.globalAlpha = Math.sin(Math.PI * p) * 0.9;
  ctx.fillRect(xe - 4, 0, 8, H); ctx.globalAlpha = 1;
}

// Camada de cima dos cortes estruturais: a tomada nova recortada + a luz (faixa ou colmeia).
function structuralCut(ctx, u) {
  const { nxt: B, cut, p } = cutState(u);
  if (!cut || cut.kind === 'whip') return;
  const e = cut.vertical ? E.inOutSine(p) : E.inOutCubic(p);
  if (cut.kind === 'bar') {
    const ang = cut.vertical ? 0 : -0.32;
    const span = (cut.vertical ? H : W) + 900;
    const pos = lerp(-450, span - 450, e);
    const x = cut.dir > 0 ? -450 + pos : W + 450 - pos;
    const rot = (f) => { ctx.translate(W / 2, H / 2); ctx.rotate(f); ctx.translate(-W / 2, -H / 2); };
    ctx.save();
    if (cut.vertical) {
      ctx.beginPath(); ctx.rect(0, H - pos, W, pos + 10); ctx.clip();          // de baixo para cima
    } else {
      rot(ang);
      ctx.beginPath();
      if (cut.dir > 0) ctx.rect(-1200, -800, x + 1200, H + 1600); else ctx.rect(x, -800, W + 1600, H + 1600);
      ctx.clip();
      rot(-ang);
    }
    drawShot(ctx, B, u, { extraZoom: 1.08 - 0.08 * e, alpha: 0.998 });
    sceneShade(ctx, B.u0);
    ctx.restore();
    // a faixa dourada, com um brilho mais claro no meio
    ctx.save();
    if (cut.vertical) {
      ctx.fillStyle = goldGrad(ctx, H - pos - 60, H - pos + 20);
      ctx.fillRect(0, H - pos - 60, W, 80);
      ctx.fillStyle = 'rgba(255,240,190,0.85)'; ctx.fillRect(0, H - pos - 26, W, 8);
    } else {
      rot(ang);
      ctx.fillStyle = goldGrad(ctx, 0, H);
      const bx = x - (cut.dir > 0 ? 40 : 12);
      ctx.fillRect(bx, -800, 52, H + 1600);
      ctx.fillStyle = 'rgba(255,240,190,0.8)'; ctx.fillRect(bx + 20, -800, 6, H + 1600);
    }
    ctx.restore();
    return;
  }
  if (cut.kind === 'hex') {
    // colmeia de luz: as linhas dos hexágonos acendem e cada célula abre a tomada nova,
    // do centro para fora; no beat do corte a tela inteira já é a tomada nova.
    const r = 120;
    const cx = W / 2, cy = H * 0.48;
    const cells = [];
    hexGrid(r, (hx, hy) => cells.push([hx, hy, Math.hypot(hx - cx, hy - cy) / Math.hypot(W, H)]));
    ctx.save();
    ctx.lineWidth = 5; ctx.strokeStyle = C.goldHi; ctx.shadowColor = C.gold; ctx.shadowBlur = 18;
    for (const [hx, hy, d] of cells) {
      const a = clamp((p * 1.7 - d * 1.2) * 2.5);
      if (a <= 0) continue;
      ctx.globalAlpha = a * (1 - clamp((p - 0.75) / 0.25) * 0.6);
      hexPath(ctx, hx, hy, r * 0.97); ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    for (const [hx, hy, d] of cells) {
      const k = E.outCubic(clamp((p - 0.35 - d * 0.55) / 0.3));
      if (k <= 0) continue;
      const rr = r * Math.min(1.02, k * 1.02);
      for (let j = 0; j < 6; j++) {
        const a = (j * TAU) / 6;
        const px = hx + rr * Math.cos(a), py = hy + rr * Math.sin(a);
        j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
    }
    ctx.clip();
    drawShot(ctx, B, u, { extraZoom: 1.1 - 0.1 * p, alpha: 0.998 });
    sceneShade(ctx, B.u0);
    ctx.restore();
  }
}

// Depois do corte em colmeia, as linhas de luz continuam acesas e apagam (resto da luz).
function hexAfterglow(ctx, u, u0) {
  const a = 1 - prog(u, u0, u0 + 1.2);
  if (a <= 0) return;
  ctx.save();
  ctx.lineWidth = 3; ctx.strokeStyle = C.goldHi;
  ctx.globalAlpha = a * 0.55;
  ctx.globalCompositeOperation = 'lighter';
  hexGrid(120, (hx, hy) => { hexPath(ctx, hx, hy, 120 * (0.97 + 0.08 * (1 - a))); ctx.stroke(); });
  ctx.restore();
}

// ---------------------------------------------------------------- cena 1: gancho (u 0..8)
function sceneHook(ctx, u) {
  sceneShade(ctx, u);
  // risco de luz dourada percorrendo a cena desde o quadro 0
  const sweep = (u * 0.42) % 1.6 - 0.3;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(W * (sweep - 0.25), 0, W * (sweep + 0.25), H * 0.35);
  g.addColorStop(0, 'rgba(255,200,60,0)'); g.addColorStop(0.5, 'rgba(255,205,80,0.16)'); g.addColorStop(1, 'rgba(255,200,60,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const exit = null;                         // a colmeia do corte come os textos
  const base1 = 1035;
  // assinatura da marca no topo, já no quadro 0 (mesmo desenho do rótulo dos capítulos)
  {
    const k = springU(u, -0.35, SPRING.snappy);
    const lo = 0;
    ctx.save();
    ctx.globalAlpha = 1 - lo;
    ctx.translate(-lo * 120, 0);
    const y = 330;
    hexPath(ctx, X0 + 18, y - 14, 18 * k, Math.PI / 6); ctx.fillStyle = C.gold; ctx.fill();
    ctx.beginPath(); ctx.rect(X0 + 44, y - 50, 800 * E.outCubic(clamp(k)), 70); ctx.clip();
    uiText(ctx, 'M2 STUDIO AUTOMOTIVO', X0 + 52, y, 34, 700, C.gold, { track: 8 });
    ctx.restore();
  }
  // "SEU CARRO" (fala em 0,93 e 1,33)
  slamWord(ctx, 'SEU', X0, base1, 132, u, 0.85, chromeGrad, { exit });
  slamWord(ctx, 'CARRO', X0 + 300, base1, 132, u, 1.25, chromeGrad, { exit });
  // "MERECE UM CUIDADO" (2,07 .. 2,8)
  slamWord(ctx, 'MERECE UM', X0, base1 + 96, 76, u, 2.0, chromeGrad, { weight: 600, exit, stagger: 0.02 });
  slamWord(ctx, 'CUIDADO', X0 + 525, base1 + 96, 76, u, 2.7, chromeGrad, { weight: 600, exit, stagger: 0.02 });
  // "DE OUTRO" (3,6 .. 4,0) e "NÍVEL." (4,8) grande e dourado
  slamWord(ctx, 'DE OUTRO', X0, base1 + 196, 94, u, 3.55, chromeGrad, { exit, stagger: 0.03 });
  const nk = springU(u, 4.72, SPRING.bouncy);
  if (nk > 0) {
    ctx.save();
    const sz = 236;
    const sc = 1 + 0.06 * wobble(u * M.GRID.period - 4.72 * M.GRID.period, 3, 7);
    ctx.translate(X0, base1 + 418); ctx.scale(sc, sc); ctx.translate(-X0, -(base1 + 418));
    ctx.shadowColor = 'rgba(245,184,0,0.35)'; ctx.shadowBlur = 40;
    slamWord(ctx, 'NÍVEL', X0 - 6, base1 + 418, sz, u, 4.72, goldGrad, { stagger: 0.03, cfg: SPRING.bouncy, rise: 0.6 });
    ctx.restore();
  }
}

// ---------------------------------------------------------------- cena 2: chegada (u 8..16)
function sceneArrive(ctx, u) {
  hexAfterglow(ctx, u, 8);
  sceneShade(ctx, u);
  // "BEM-VINDO À" pequeno dourado + "M2 STUDIO" só depois do letreiro (11..14), sobre o teto de luz
  if (u >= 10.9 && u < 16) {
    const ex = null;                         // a faixa do corte cobre os textos
    slamWord(ctx, 'ESTÉTICA', X0, 1180, 112, u, 11.05, chromeGrad, { exit: ex });
    slamWord(ctx, 'AUTOMOTIVA', X0, 1300, 112, u, 11.3, goldGrad, { exit: ex });
  }
  // selo com o pino: Campo Formoso · BA (fala em 12,3)
  const k = springU(u, 12.25, SPRING.snappy);
  const out = 0;
  if (k > 0 && out < 1) {
    ctx.save();
    const y = 1385 + (1 - k) * 60 + out * 80;
    ctx.globalAlpha = clamp(k * 1.5) * (1 - out);
    const label = CITY.toUpperCase();
    ctx.font = font(40, 600, UI); ctx.letterSpacing = '6px';
    const tw = ctx.measureText(label).width;
    ctx.letterSpacing = '0px';
    const pw = (tw + 120) * E.outCubic(clamp(k));
    rrect(ctx, X0, y - 50, pw, 76, 38); ctx.fillStyle = 'rgba(10,9,8,0.72)'; ctx.fill();
    ctx.beginPath(); rrect(ctx, X0, y - 50, pw, 76, 38); ctx.clip();
    iconPin(ctx, X0 + 44, y - 12, 26, C.gold);
    uiText(ctx, label, X0 + 84, y + 2, 40, 600, C.white, { track: 6 });
    ctx.restore();
  }
}

// ---------------------------------------------------------------- capítulos de serviço (u 16..40)
// Medidas da lista de um capítulo (a sombra de baixo acompanha a altura dela).
function chapterLayout(ctx, ch) {
  const maxW = W - X0 - 60;
  const itemF = 54, subF = 36, lineH = 64, subH = 46, gap = 34;
  const rows = [];
  let y = 0;
  for (const [ui, name, sub] of ch.items) {
    const lines = wrap(ctx, name, font(itemF, 600, UI), maxW - 90);
    const subLines = sub ? sub.split('\n').flatMap((ln) => wrap(ctx, ln, font(subF, 500, UI), maxW - 90)) : [];
    const h = lines.length * lineH + subLines.length * subH + gap;
    rows.push({ ui, lines, subLines, y, h });
    y += h;
  }
  const top = S.y + S.h - 10 - y + gap;
  return { rows, top, maxW, itemF, subF, lineH, subH };
}
// Sombras de leitura de cada cena. Também usadas dentro da tomada nova durante o corte estrutural,
// para o vídeo não "escurecer de repente" no beat do corte.
function sceneShade(ctx, u) {
  if (u < 8) { shade(ctx, H * 0.44, H * 0.82, 0, 0.78); shade(ctx, H * 0.24, 0, 0, 0.55); return; }
  if (u < 16) { shade(ctx, H * 0.42, H * 0.74, 0, 0.84); return; }
  if (u < 40) {
    const ch = CHAPTERS.find((c) => u >= c.u0 && u < c.u1);
    const { top } = chapterLayout(ctx, ch);
    shade(ctx, 0, 760, 0.86, 0);
    shade(ctx, top - 300, top + 20, 0, 0.82);
    return;
  }
  shade(ctx, H * 0.4, H * 0.72, 0, 0.88);
}

function sceneChapter(ctx, u, ch) {
  const ex0 = ch.u1 + 1;                     // sem saída: a faixa do corte cobre a cena inteira
  const { rows, top, maxW, itemF, subF, lineH, subH } = chapterLayout(ctx, ch);
  sceneShade(ctx, ch.u0);
  // linha: hexágono + "SERVIÇO 01 / 03"
  const lk = springU(u, ch.u0 + 0.05, SPRING.snappy);
  const lo = prog(u, ex0, ex0 + 0.4);
  if (lk > 0 && lo < 1) {
    ctx.save();
    ctx.globalAlpha = (1 - lo);
    const y = 330;
    ctx.translate(-lo * 120, 0);
    hexPath(ctx, X0 + 18, y - 14, 18 * lk, Math.PI / 6); ctx.fillStyle = C.gold; ctx.fill();
    ctx.beginPath(); ctx.rect(X0 + 44, y - 50, 700 * E.outCubic(clamp(lk)), 70); ctx.clip();
    uiText(ctx, `SERVIÇOS ${ch.n} / 03`, X0 + 52, y, 34, 700, C.gold, { track: 8 });
    ctx.restore();
  }
  // título em uma ou duas linhas, a segunda menor e dourada
  let base = 480;
  ch.title.forEach((line, li) => {
    const second = li === 1;
    const size = fitDisplay(ctx, line, second ? 92 : 150, maxW);
    base += li === 0 ? 0 : size * 1.02;
    slamWord(ctx, line, X0 - 4, base, size, u, ch.u0 + 0.1 + li * 0.25, second ? goldGrad : chromeGrad,
      { exit: [ex0 - 0.05 + li * 0.05, ex0 + 0.4 + li * 0.05], stagger: 0.028 });
  });
  // sublinhado dourado que corre
  const ul = E.outExpo(prog(u, ch.u0 + 0.35, ch.u0 + 1.2)) * (1 - E.inCubic(prog(u, ex0, ex0 + 0.45)));
  if (ul > 0) {
    const y = base + 40;
    ctx.fillStyle = goldGrad(ctx, y, y + 10);
    ctx.fillRect(X0, y, 260 * ul, 10);
  }
  // lista de serviços
  rows.forEach((r, j) => {
    const k = springU(u, r.ui, SPRING.snappy);
    if (k <= 0.001) return;
    const o = E.inBack(prog(u, ex0 + j * 0.04, ex0 + 0.4 + j * 0.04), 1.4);
    if (o >= 1) return;
    const ry = top + r.y;
    ctx.save();
    ctx.translate(-o * (W * 0.9), 0);
    // marcador: hexágono dourado com o check que se desenha
    iconCheckHex(ctx, X0 + 28, ry - 18, 28, E.outBack(clamp(k * 1.25), 2.2));
    // texto entra por uma janela que se abre da esquerda
    ctx.beginPath(); ctx.rect(X0 + 70, ry - 64, (W - X0) * E.outCubic(clamp(k)), r.h + 20); ctx.clip();
    const tx = X0 + 82 - (1 - k) * 40;
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 14;
    r.lines.forEach((ln, i) => uiText(ctx, ln, tx, ry + i * lineH, itemF, 600, C.white));
    r.subLines.forEach((ln, i) => uiText(ctx, ln, tx, ry + (r.lines.length - 1) * lineH + (i + 1) * subH + 4, subF, 500, C.goldHi));
    ctx.restore();
  });
}

// Brilho que atravessa a lataria (polimento), só na tomada da lateral.
function paintGlint(ctx, u, u0, u1) {
  const p = prog(u, u0, u1);
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const x = lerp(-0.4, 1.4, E.inOutSine(p)) * W;
  const g = ctx.createLinearGradient(x - 260, 0, x + 260, 300);
  g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(0.5, `rgba(255,226,150,${0.38 * Math.sin(Math.PI * p)})`); g.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---------------------------------------------------------------- cena 6: chamada (u 40..44)
function sceneCTA(ctx, u) {
  hexAfterglow(ctx, u, 40);
  sceneShade(ctx, u);
  const ex = [43.25, 43.75];
  slamWord(ctx, 'CHAMA NO', X0, 1130, 104, u, 40.05, chromeGrad, { exit: ex });
  slamWord(ctx, 'WHATSAPP', X0, 1245, 118, u, 40.35, goldGrad, { exit: ex });
  // botão com o número
  const k = springU(u, 40.6, SPRING.bouncy);
  const o = E.inBack(prog(u, 43.3, 43.8));
  if (k > 0 && o < 1) {
    const bw = 720, bh = 128, bx = X0, by = 1310;
    ctx.save();
    const pulse = 1 + 0.04 * bump(u, 42.2, 0.5);
    ctx.translate(bx, by + bh / 2); ctx.scale(k * pulse * (1 - o), k * pulse * (1 - o)); ctx.translate(-bx, -(by + bh / 2));
    rrect(ctx, bx, by, bw, bh, bh / 2); ctx.fillStyle = goldGrad(ctx, by, by + bh); ctx.fill();
    iconWhatsApp(ctx, bx + 78, by + bh / 2, 40, C.ink, C.gold);
    uiText(ctx, PHONE, bx + 140, by + 84, 62, 700, C.ink, { track: 1 });
    ctx.restore();
  }
}

// Saída para a logo: a câmera sobe para as luzes do teto e a luz toma a tela.
function riseToLight(ctx, u) {
  const p = prog(u, 43.2, 44);
  if (p <= 0) return 0;
  return p;
}

// ---------------------------------------------------------------- cena 7: logo (u 44..54)
let LOGO = null;
function sceneEnd(ctx, u, IMG) {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  // colmeia de luz ao fundo, girando bem devagar, quase apagada
  ctx.save();
  ctx.globalAlpha = 0.12 + 0.18 * (1 - prog(u, 44, 46.5));
  ctx.strokeStyle = C.gold; ctx.lineWidth = 2.5;
  ctx.translate(W / 2, 780); ctx.rotate(0.04 * (u - 44) * M.GRID.period); ctx.scale(1 + 0.012 * (u - 44), 1 + 0.012 * (u - 44)); ctx.translate(-W / 2, -780);
  hexGrid(150, (hx, hy) => {
    const d = Math.hypot(hx - W / 2, hy - 780);
    const a = clamp(1 - d / 900);
    if (a <= 0) return;
    ctx.globalAlpha = (0.08 + 0.22 * a) * (0.6 + 0.4 * (1 - prog(u, 44, 47)));
    hexPath(ctx, hx, hy, 146); ctx.stroke();
  });
  ctx.restore();
  // explosão de luz atrás da logo no 44
  const burst = 1 - prog(u, 44, 45.6);
  if (burst > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(W / 2, 760, 0, W / 2, 760, 900);
    g.addColorStop(0, `rgba(255,214,90,${0.55 * burst})`); g.addColorStop(1, 'rgba(255,214,90,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  // logo (a arte enviada, com o fundo preto se fundindo ao fundo)
  const L = IMG.logo;
  if (L) {
    const k = springU(u, 44, SPRING.gentle);
    const lw = 1040, lh = lw * L.height / L.width;
    const cx = W / 2, cy = 770;
    const sc = lerp(1.18, 1, k) * (1 + 0.012 * (u - 44) * M.GRID.period / 3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighten';
    ctx.globalAlpha = clamp(k * 1.6);
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.drawImage(L, -lw / 2, -lh / 2, lw, lh);
    ctx.restore();
    // reflexo correndo pelo cromado (passa duas vezes)
    for (const s0 of [45.2, 49.4]) {
      const p = prog(u, s0, s0 + 1.6);
      if (p <= 0 || p >= 1) continue;
      if (!LOGO) LOGO = document.createElement('canvas');
      LOGO.width = W; LOGO.height = 760;
      const lc = LOGO.getContext('2d');
      lc.clearRect(0, 0, W, 760);
      lc.save(); lc.translate(cx, 380); lc.scale(sc, sc); lc.drawImage(L, -lw / 2, -lh / 2, lw, lh); lc.restore();
      lc.globalCompositeOperation = 'destination-in';
      const x = lerp(-300, W + 300, E.inOutSine(p));
      const g = lc.createLinearGradient(x - 160, 0, x + 160, 200);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      lc.fillStyle = g; lc.fillRect(0, 0, W, 760);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
      ctx.drawImage(LOGO, 0, cy - 380); ctx.restore();
    }
  }
  // contatos
  const rows = [
    [46, (y) => iconWhatsApp(ctx, X0 + 52, y - 22, 34, C.ink, C.gold), PHONE, 64, 700, true],
    [46.5, (y) => iconInstagram(ctx, X0 + 52, y - 20, 30, C.gold), IG, 50, 600, false],
    [47, (y) => iconPin(ctx, X0 + 52, y - 18, 32, C.gold), CITY, 50, 600, false],
  ];
  let y = 1215;
  rows.forEach(([u0, icon, str, size, wgt, pill], j) => {
    const k = springU(u, u0, SPRING.snappy);
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(k * 1.4);
    const yy = y + (1 - k) * 50;
    if (pill) {
      ctx.font = font(size, wgt, UI);
      const tw = ctx.measureText(str).width;
      const bw = (tw + 170) * E.outCubic(clamp(k)), bh = 112;
      rrect(ctx, X0, yy - bh / 2 - 22, bw, bh, bh / 2);
      ctx.fillStyle = goldGrad(ctx, yy - 80, yy + 40); ctx.fill();
      ctx.beginPath(); rrect(ctx, X0, yy - bh / 2 - 22, bw, bh, bh / 2); ctx.clip();
      icon(yy);
      uiText(ctx, str, X0 + 118, yy, size, wgt, C.ink, { track: 1 });
    } else {
      icon(yy);
      uiText(ctx, str, X0 + 110, yy, size, wgt, C.white, { track: 0.5 });
    }
    ctx.restore();
    y += j === 0 ? 132 : 92;
  });
}

// ---------------------------------------------------------------- composição
function draw(ctx, u, t, IMG) {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  if (u < 44) {
    // câmera subindo para a luz no fim da chamada
    const lp = riseToLight(ctx, u);
    if (lp > 0) {
      ctx.save();
      const e = E.inCubic(lp);
      ctx.translate(0, e * 520); ctx.translate(W / 2, H * 0.2); ctx.scale(1 + 0.5 * e, 1 + 0.5 * e); ctx.translate(-W / 2, -H * 0.2);
      drawFootage(ctx, u);
      ctx.restore();
    } else drawFootage(ctx, u);
    if (u < 8) sceneHook(ctx, u);
    else if (u < 16) sceneArrive(ctx, u);
    else if (u < 40) {
      const ch = CHAPTERS.find((c) => u >= c.u0 && u < c.u1);
      if (u >= 28.5 && u < 30.5) paintGlint(ctx, u, 28.45, 29.9);
      sceneChapter(ctx, u, ch);
    } else sceneCTA(ctx, u);
    structuralCut(ctx, u);
    if (lp > 0) {
      // a luz do teto abre para o preto da logo (um dos dois momentos de luz cheia do filme)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,214,120,${0.85 * E.inQuad(lp)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  } else {
    sceneEnd(ctx, u, IMG);
  }
}

// Vinheta + granulação de filme (depois do motion blur, para não ser apagada pela média).
function post(ctx, u, t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H * 0.5, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (!GRAIN.length) makeGrain();
  const f = Math.floor(t * 24) % GRAIN.length;
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(GRAIN[f], 'repeat'); ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
const GRAIN = [];
function makeGrain() {
  for (let k = 0; k < 6; k++) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d'); const im = x.createImageData(256, 256);
    const rnd = M.mulberry32(1000 + k * 77);
    for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (rnd() - 0.5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); GRAIN.push(c);
  }
}

// ---------------------------------------------------------------- harness
CLIPINFO = await fetch('assets/clips/index.json').then((r) => r.json());
await M.film({
  fonts: [font(100, 800, DISPLAY), font(100, 600, DISPLAY), font(40, 500, UI), font(40, 600, UI), font(40, 700, UI)],
  images: { logo: 'assets/logo/m2-logo-original.png' },
  hits: HITS,
  samples: 12,
  draw,
  post,
});
window.filmReady = false;                    // só fica pronto depois de instalar o seek com carregamento

// Antes de pintar um quadro, descobre quais quadros de vídeo ele usa (passada de coleta num canvas
// mínimo, com o mesmo draw) e espera carregá-los. Assim o quadro t é sempre o mesmo, em qualquer ordem.
const paint = window.seek;
const probe = document.createElement('canvas'); probe.width = 8; probe.height = 8;
const pctx = probe.getContext('2d');
const IMGS = {};
{ const im = new Image(); im.src = 'assets/logo/m2-logo-original.png'; await im.decode(); IMGS.logo = im; }
window.seek = async (t) => {
  const fps = Number(new URLSearchParams(location.search).get('fps') || 60);
  COLLECT = new Set();
  for (let k = 0; k <= 12; k++) {
    const tt = t + 0.5 / fps + (k / 12) * (0.5 / fps);
    pctx.save(); draw(pctx, M.U(tt), tt, IMGS); pctx.restore();
  }
  const need = COLLECT; COLLECT = null;
  await loadFrames(need);
  paint(t);
};
await window.seek(0);
window.filmReady = true;

// IlumiCar — Reels 30s: função pura do tempo. window.seek(t) pinta o quadro t (lib/motion.js).
// Tudo em beats (u) no grid de beats.json: 120 bpm, 1 beat = 0,5 s, 60 beats.
// Plano: docs/shotlist.md. Locução: audio/vo.wav, palavras com tempo em vo_words.json.
import * as M from './lib/motion.js';

const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, kf, bump, font, layout, text, fill, rrect, mulberry32, noise1 } = M;

// ---------------------------------------------------------------- marca (assets/brand.json)
const C = {
  black: '#000000', asphalt: '#14171c', asphalt2: '#1b1f26', line: '#2a3039',
  text: '#eef1f5', muted: '#9ba5b2', xenon: '#cfe3ff', red: '#d4201a',
};
const XEN = '207, 227, 255';
const DISPLAY = 'Display', UI = 'UI';
const SAFE = FORMAT.safe;                // 72..1008 x 250..1490 no 9x16
const X0 = SAFE.x;

// Fim do vídeo: @ e site da loja. null = mostra "Link na bio".
const END = { handle: '@ilumicar_', site: 'ilumicar.vercel.app' };

// Acentos visuais (o som já está na trilha: audio/score.py). [beat, rótulo, sfx]
const HITS = [
  [0, 'faróis acendem', 'none'],
  [8, 'LEDs: carrossel', 'none'],
  [20, 'farol amarelado', 'none'],
  [30, 'lavagem', 'none'],
  [40, 'site no celular', 'none'],
  [52, 'logo', 'none'],
];

// ---------------------------------------------------------------- utilitários
const easeIO = E.inOutCubic;
const smooth = (a, b, u) => { const p = prog(u, a, b); return p * p * (3 - 2 * p); };
const logZoom = (a, b, p) => a * (b / a) ** p;
let OFF = null, OFFX = null, GRAIN = [];

function offscreen() {
  if (!OFF) { OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H; OFFX = OFF.getContext('2d'); }
  OFFX.setTransform(1, 0, 0, 1, 0, 0);
  OFFX.globalCompositeOperation = 'source-over';
  OFFX.globalAlpha = 1;
  OFFX.filter = 'none';
  OFFX.clearRect(0, 0, W, H);
  return OFFX;
}

// Palavra que sobe de dentro de uma máscara (linha de base), com leve atraso por letra.
// a = beat de entrada, b = beat de saída (sobe e some pela mesma máscara). Retorna a largura.
function maskWord(ctx, str, x, y, size, weight, family, color, a, b = Infinity, u, { align = 'left', track = 0, glow = 0 } = {}) {
  const f = font(size, weight, family);
  const L = layout(ctx, str, f, track);
  const x0 = align === 'center' ? x - L.width / 2 : align === 'right' ? x - L.width : x;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0 - size, y - L.asc - size * 0.25, L.width + size * 2, L.asc + L.desc + size * 0.4); ctx.clip();
  ctx.font = f; ctx.textAlign = 'center';
  L.glyphs.forEach((g, i) => {
    const k = springU(u, a + i * 0.035, SPRING.snappy);
    const out = u > b ? E.inCubic(prog(u, b + i * 0.02, b + 0.45 + i * 0.02)) : 0;
    if (k <= 0 || out >= 1) return;
    const dy = (1 - k) * (L.asc + size * 0.3) - out * (L.asc + size * 0.35);
    ctx.fillStyle = color;
    if (glow > 0) { ctx.shadowColor = `rgba(${XEN}, ${0.85 * glow * (1 - clamp(k))})`; ctx.shadowBlur = 30; }
    ctx.letterSpacing = `${track}px`;
    ctx.fillText(g.ch, x0 + g.cx, y + dy);
  });
  ctx.letterSpacing = '0px';
  ctx.restore();
  return L.width;
}

function glowDot(ctx, x, y, r, a, rgb = XEN) {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${a})`);
  g.addColorStop(0.12, `rgba(${rgb},${a * 0.85})`);
  g.addColorStop(0.4, `rgba(${rgb},${a * 0.22})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function streak(ctx, x, y, len, thick, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, thick / len);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, len);
  g.addColorStop(0, `rgba(255,255,255,${a})`);
  g.addColorStop(0.25, `rgba(${XEN},${a * 0.55})`);
  g.addColorStop(1, `rgba(${XEN},0)`);
  ctx.fillStyle = g; ctx.fillRect(-len, -len, len * 2, len * 2);
  ctx.restore();
}

// ---------------------------------------------------------------- carro (hero-car.webp, 1672x940)
const LAMP_L = [817, 545], LAMP_R = [1217, 545];
const IGNITION = [[0, 0], [0.07, 0.85], [0.13, 0.05], [0.22, 0.95], [0.3, 0.25], [0.4, 1], [0.52, 0.7], [0.62, 1], [1, 1]];
const ign = (p) => kf(p, IGNITION, E.linear);

// =============================================================== S1 gancho (u -∞..8)
function sceneHook(ctx, u, IMG) {
  fill(ctx, C.black);
  const car = IMG.car;
  // câmera: aproximação lenta e depois o mergulho no farol direito (u 6.9 → 8)
  const dive = E.inExpo(prog(u, 6.9, 8.05));
  const push = logZoom(1, 1.1, easeIO(prog(u, 0, 7)));
  const s = 1.2 * push * logZoom(1, 14, dive);
  const fx = lerp(850, LAMP_R[0], easeIO(prog(u, 6.6, 7.9)));
  const fy = lerp(560, LAMP_R[1], easeIO(prog(u, 6.6, 7.9)));
  const cx = 540, cy = lerp(1090, 980, easeIO(prog(u, 6.6, 7.9)));
  const toC = (ix, iy) => [cx + (ix - fx) * s, cy + (iy - fy) * s];

  // faróis: partida do xenônio; o quadro 0 já está no meio da primeira piscada
  const lamp = (d) => ign(prog(u, -0.42 + d, 1.48 + d));
  const lampL = lamp(0), lampR = lamp(0.3);
  const reveal = E.inOutCubic(prog(u, 1.1, 4.6));

  // carro revelado pela luz: máscara elíptica que cresce a partir dos faróis
  if (reveal > 0) {
    const o = offscreen();
    o.save(); o.translate(cx, cy); o.scale(s, s); o.translate(-fx, -fy);
    o.drawImage(car, 0, 0);
    o.restore();
    o.globalCompositeOperation = 'destination-in';
    const [mx, my] = toC(1017, 560);
    const r = lerp(30, 1500, reveal) * (s / 1.2);
    o.save(); o.translate(mx, my); o.scale(1, 0.62);
    const g = o.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    o.fillStyle = g; o.fillRect(-r, -r, r * 2, r * 2);
    o.restore();
    ctx.save();
    ctx.filter = `brightness(${lerp(0.35, 1, reveal).toFixed(3)})`;
    ctx.drawImage(OFF, 0, 0);
    ctx.restore();
    // fundo e chão somem nas bordas da foto
    const top = toC(0, 300)[1], bot = toC(0, 940)[1];
    let gr = ctx.createLinearGradient(0, top - 40, 0, top + 260 * s / 1.2);
    gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, top + 260 * s / 1.2);
    gr = ctx.createLinearGradient(0, bot - 330 * s / 1.2, 0, bot);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000');
    ctx.fillStyle = gr; ctx.fillRect(0, bot - 330 * s / 1.2, W, H);
  }

  // luzes (aditivas)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const settle = lerp(1, 0.55, easeIO(prog(u, 4, 6)));
  const diveGlow = E.inCubic(prog(u, 6.8, 8));
  const [lx, ly] = toC(...LAMP_L), [rx, ry] = toC(...LAMP_R);
  glowDot(ctx, lx, ly, 120 * s / 1.2, lampL * settle);
  glowDot(ctx, rx, ry, 120 * s / 1.2 + diveGlow * 400, Math.min(1, lampR * settle + diveGlow));
  const fp = E.outExpo(prog(u, -0.6, 1.4));
  const flare = fp * lerp(1, 0.4, easeIO(prog(u, 3.5, 6)));
  streak(ctx, (lx + rx) / 2, ly, lerp(60, 760, fp), 7, flare * 0.9);
  ctx.restore();

  // marca + manchete (cada palavra entra quando é falada)
  const out = E.inCubic(prog(u, 7.25, 7.9));
  if (out < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - out;
    ctx.translate(0, -out * 60);
    logoAt(ctx, IMG.logo, X0 - 8, 255, 360, prog(u, 0.6, 1.9), u);
    const S = 132, lh = S * 0.9;
    const y1 = 520;
    const w1 = maskWord(ctx, 'SEU', X0, y1, S, 800, DISPLAY, C.text, 3.0, Infinity, u, { glow: 1 });
    maskWord(ctx, 'CARRO', X0 + w1 + S * 0.22, y1, S, 800, DISPLAY, C.text, 3.45, Infinity, u, { glow: 1 });
    const w2 = maskWord(ctx, 'GANHA', X0, y1 + lh, S, 800, DISPLAY, C.text, 4.2, Infinity, u, { glow: 1 });
    maskWord(ctx, 'OUTRA', X0 + w2 + S * 0.22, y1 + lh, S, 800, DISPLAY, C.text, 5.0, Infinity, u, { glow: 1 });
    maskWord(ctx, 'CARA.', X0, y1 + lh * 2, S, 800, DISPLAY, C.red, 5.9, Infinity, u);
    ctx.restore();
  }
}

// Logo enviada (fundo preto): acende por uma varredura de luz com borda suave, da esquerda para a direita.
function logoAt(ctx, img, x, y, w, p, u) {
  if (p <= 0 || !img) return;
  const h = w * img.height / img.width;
  const e = E.inOutCubic(p);
  const feather = w * 0.35;
  const ex = lerp(x - feather, x + w + feather, e);
  if (p < 1) {
    const o = offscreen();
    o.drawImage(img, x, y, w, h);
    o.globalCompositeOperation = 'destination-in';
    const g = o.createLinearGradient(ex - feather, 0, ex, 0);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    o.fillStyle = g; o.fillRect(0, y - 20, ex, h + 40);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(OFF, 0, 0);
    // o brilho percorre a linha vermelha da logo
    streak(ctx, ex - feather * 0.5, y + h * 0.69, w * 0.22, 5, 0.8 * Math.sin(Math.PI * p));
    ctx.restore();
  } else {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(img, x, y, w, h); ctx.restore();
  }
}

// =============================================================== S2 LEDs (u 8..20)
const PRODUCTS = [
  { img: 'p7', name: 'Super LED H11 8.000K', tags: ['H11', '8.000K', 'Canbus'] },
  { img: 'p15', name: 'Projetor Bi-LED Universal', tags: ['Bi-LED', 'Projetor'] },
  { img: 'p36', name: 'Super LED H7 3 Cores', tags: ['H7', '3 cores', 'Controle pelo celular'] },
  { img: 'p14', name: 'Par Seta Sequencial de LED', tags: ['Moto', 'Sequencial'] },
  { img: 'p24', name: 'Super LED 9005 6.000K', tags: ['9005', '6.000K'] },
  { img: 'p11', name: 'LED Pingo T10 Canbus', tags: ['T10', 'Canbus'] },
];
const CAROUSEL = [[7.5, -1], [8.1, 0], [10.4, 1], [12.4, 2], [14.4, 3], [16.4, 4], [18.4, 5]];
const SPR_CAR = { stiffness: 150, damping: 19 };

function sceneLeds(ctx, u, IMG) {
  // fundo: asfalto com um halo de luz atrás do produto
  fill(ctx, C.black);
  const hz = 900;
  let g = ctx.createRadialGradient(540, hz, 0, 540, hz, 760);
  g.addColorStop(0, '#1b2230'); g.addColorStop(0.5, '#0b0e13'); g.addColorStop(1, '#000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // o brilho do farol (fim da cena 1) se dissolve aqui
  const carry = 1 - E.outCubic(prog(u, 8, 9.4));
  if (carry > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowDot(ctx, 540, 940, lerp(300, 900, 1 - carry), carry * 0.95); ctx.restore(); }

  // manchete
  const S = 128, y1 = 410;
  const w1 = maskWord(ctx, 'LEDS', X0, y1, S, 800, DISPLAY, C.text, 7.9, 19.2, u);
  maskWord(ctx, 'PARA', X0 + w1 + S * 0.22, y1, S, 800, DISPLAY, C.text, 8.8, 19.25, u);
  const w2 = maskWord(ctx, 'CARRO', X0, y1 + S * 0.9, S, 800, DISPLAY, C.text, 9.3, 19.3, u);
  const w3 = maskWord(ctx, 'E', X0 + w2 + S * 0.22, y1 + S * 0.9, S, 800, DISPLAY, C.text, 10.0, 19.35, u);
  maskWord(ctx, 'MOTO', X0 + w2 + w3 + S * 0.44, y1 + S * 0.9, S, 800, DISPLAY, C.red, 10.2, 19.4, u);

  // contador: 38 produtos no site
  const cp = E.outCubic(prog(u, 10.8, 12.6));
  if (u > 10.6) {
    const n = Math.round(38 * cp);
    const a = smooth(10.6, 11.2, u) * (1 - smooth(19.0, 19.5, u));
    ctx.save(); ctx.globalAlpha = a;
    text(ctx, `${n} produtos no site`, X0 + 2, y1 + S * 0.9 + 74, font(40, 600, UI), C.muted);
    ctx.restore();
  }

  // carrossel com profundidade
  const pos = springKeys(u, CAROUSEL, SPR_CAR);
  const cy = 880, size = 620;
  const order = PRODUCTS.map((p, i) => ({ p, i, d: i - pos })).filter((o) => Math.abs(o.d) < 1.8)
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  for (const { p, d } of order) {
    const ad = Math.abs(d);
    const sc = lerp(1, 0.52, clamp(ad));
    const x = 540 + Math.sign(d) * (ad < 1 ? ad * 560 : 560 + (ad - 1) * 260);
    const a = clamp(1 - Math.max(0, ad - 0.55) * 1.3);
    if (a <= 0) continue;
    const img = IMG[p.img];
    ctx.save();
    ctx.globalAlpha = a;
    // leve flutuação
    const bob = 10 * Math.sin((u + d * 3) * 0.9);
    ctx.translate(x, cy + bob); ctx.scale(sc, sc);
    ctx.rotate(-d * 0.08);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }
  // brilho de chão sob o produto atual
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  streak(ctx, 540, 1180, 420, 10, 0.35 * smooth(8.2, 9, u) * (1 - smooth(19.2, 19.8, u)));
  ctx.restore();

  // rótulo do produto em destaque (nome + selos), troca junto do carrossel
  const k = Math.round(clamp(pos, 0, PRODUCTS.length - 1));
  const frac = pos - k;
  const la = clamp(1 - Math.abs(frac) * 2.6) * smooth(8.3, 8.8, u) * (1 - smooth(19.2, 19.6, u));
  if (la > 0.01) {
    const P = PRODUCTS[k];
    ctx.save(); ctx.globalAlpha = la; ctx.translate(-frac * 120, 0);
    text(ctx, P.name, 540, 1250, font(48, 700, UI), C.text, 'center');
    ctx.font = font(34, 600, UI);
    const pads = 24, gap = 14, hgt = 58;
    const ws = P.tags.map((t) => ctx.measureText(t).width + pads * 2);
    let x = 540 - (ws.reduce((s0, w) => s0 + w, 0) + gap * (ws.length - 1)) / 2;
    P.tags.forEach((t, i) => {
      rrect(ctx, x, 1282, ws[i], hgt, hgt / 2);
      ctx.fillStyle = 'rgba(207,227,255,0.10)'; ctx.fill();
      ctx.strokeStyle = 'rgba(207,227,255,0.28)'; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, t, x + ws[i] / 2, 1282 + 40, font(34, 600, UI), C.xenon, 'center');
      x += ws[i] + gap;
    });
    ctx.restore();
  }

  // frases da locução, uma de cada vez no rodapé
  const lines = [['Mais luz.', 11.7, 12.8], ['Mais segurança.', 13.6, 15.2], ['Visual que chama atenção.', 16.0, 19.1]];
  for (const [s, a, b] of lines) {
    if (u < a - 0.1 || u > b + 0.7) continue;
    maskWord(ctx, s.toUpperCase(), 540, 1462, 76, 700, DISPLAY, C.text, a, b, u, { align: 'center', track: 1 });
  }
}

// =============================================================== S3 clareamento (u 20..30)
function sceneFarol(ctx, u, IMG) {
  fill(ctx, C.black);
  const g0 = ctx.createRadialGradient(540, 980, 0, 540, 980, 900);
  g0.addColorStop(0, '#11151c'); g0.addColorStop(1, '#000');
  ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);

  // manchete: pergunta, depois a resposta
  const S = 136, y1 = 420;
  maskWord(ctx, 'FAROL', X0, y1, S, 800, DISPLAY, C.text, 19.9, 24.6, u);
  maskWord(ctx, 'AMARELADO?', X0, y1 + S * 0.9, S, 800, DISPLAY, C.text, 20.7, 24.7, u);
  maskWord(ctx, 'TRANSPARENTE', X0, y1, S, 800, DISPLAY, C.text, 25.2, Infinity, u);
  maskWord(ctx, 'DE NOVO.', X0, y1 + S * 0.9, S, 800, DISPLAY, C.red, 26.8, Infinity, u);

  // cartão antes/depois (o mesmo do site), com aproximação lenta
  const cw = 1000, ch = cw * 280 / 640;
  const z = logZoom(1, 1.07, easeIO(prog(u, 20, 30)));
  const cx = 540, cy = 930;
  const enter = springU(u, 19.6, SPRING.gentle);
  ctx.save();
  ctx.translate(cx, cy + (1 - enter) * 120); ctx.scale(z, z);
  const x = -cw / 2, y = -ch / 2;
  rrect(ctx, x, y, cw, ch, 26); ctx.save(); ctx.clip();
  ctx.drawImage(IMG.antes, x, y, cw, ch);
  // linha de luz varre e limpa o farol
  const sw = E.inOutSine(prog(u, 22.6, 26.2));
  const lx = x + cw * sw;
  if (sw > 0) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, cw * sw, ch); ctx.clip();
    ctx.drawImage(IMG.depois, x, y, cw, ch);
    ctx.restore();
  }
  ctx.restore();
  // borda sutil do cartão
  rrect(ctx, x, y, cw, ch, 26); ctx.strokeStyle = 'rgba(238,241,245,0.08)'; ctx.lineWidth = 2; ctx.stroke();
  if (sw > 0 && sw < 1) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const a = Math.sin(Math.PI * sw) * 0.9 + 0.1;
    const gl = ctx.createLinearGradient(lx - 70, 0, lx + 70, 0);
    gl.addColorStop(0, `rgba(${XEN},0)`); gl.addColorStop(0.5, `rgba(255,255,255,${a})`); gl.addColorStop(1, `rgba(${XEN},0)`);
    ctx.fillStyle = gl; ctx.fillRect(lx - 70, y - 30, 140, ch + 60);
    streak(ctx, lx, y + ch / 2, ch * 0.9, 140, a * 0.5);
    // o farol brilha quando a luz passa por ele
    for (const fxp of [150 / 640, 540 / 640]) {
      const hx = x + cw * fxp;
      glowDot(ctx, hx, y + ch * 125 / 280, 230, 0.75 * bump(lx, hx, 160));
    }
    ctx.restore();
  }
  ctx.restore();

  // rótulos antes / depois
  const la = smooth(21.0, 21.6, u) * (1 - smooth(28.8, 29.4, u));
  if (la > 0) {
    ctx.save(); ctx.globalAlpha = la;
    const ty = cy - ch * z / 2 - 26;
    text(ctx, 'ANTES', cx - cw * z / 2 + 4, ty, font(30, 700, UI), C.muted, 'left', 4);
    ctx.globalAlpha = la * smooth(24.5, 25.5, u);
    text(ctx, 'DEPOIS', cx + cw * z / 2 - 4, ty, font(30, 700, UI), C.xenon, 'right', 4);
    ctx.restore();
  }

  // serviço e preço do site
  const pa = springU(u, 27.2, SPRING.gentle);
  if (pa > 0) {
    ctx.save(); ctx.globalAlpha = clamp(pa * 1.4);
    ctx.translate(0, (1 - pa) * 50);
    text(ctx, 'Clareamento de faróis', X0, 1288, font(44, 600, UI), C.muted);
    const f = font(150, 800, DISPLAY);
    text(ctx, 'R$ 150', X0 - 4, 1448, f, C.text);
    const L = layout(ctx, 'R$ 150', f);
    text(ctx, 'o par', X0 + L.width + 22, 1446, font(44, 600, UI), C.muted);
    ctx.restore();
    // traço vermelho que cresce sob o preço
    const lp = E.outCubic(prog(u, 27.6, 28.6));
    ctx.fillStyle = C.red; ctx.fillRect(X0, 1470, 220 * lp, 8);
  }
}

// =============================================================== S4 lavagem (u 30..40)
function sceneLavagem(ctx, u, IMG) {
  fill(ctx, C.black);
  const car = IMG.car;
  const s = 1.95 * logZoom(1, 1.1, easeIO(prog(u, 29.6, 40)));
  const fx = lerp(560, 700, easeIO(prog(u, 29.6, 40))), fy = 585;
  const cx = 540, cy = 1010;
  // carro
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-fx, -fy);
  ctx.drawImage(car, 0, 0);
  ctx.restore();
  // brilho escorrendo pela pintura: faixa diagonal multiplicada pela própria foto
  // (só as superfícies que já refletem acendem, como luz sobre carro molhado)
  const passes = [[31.6, 35.2], [37.0, 40.2]];
  for (const [a, b] of passes) {
    const p = prog(u, a, b);
    if (p <= 0 || p >= 1) continue;
    const o = offscreen();
    o.save(); o.translate(cx, cy); o.scale(s, s); o.translate(-fx, -fy); o.drawImage(car, 0, 0); o.restore();
    o.globalCompositeOperation = 'multiply';
    const bx = lerp(-500, W + 500, E.inOutSine(p));
    const gb = o.createLinearGradient(bx - 260, 0, bx + 260, 0);
    gb.addColorStop(0, '#000'); gb.addColorStop(0.5, '#fff'); gb.addColorStop(1, '#000');
    o.save(); o.translate(540, 1010); o.rotate(-0.42); o.translate(-540, -1010);
    o.fillStyle = gb; o.fillRect(-W, -H, W * 3, H * 3);
    o.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const amt = Math.sin(Math.PI * p);
    for (let i = 0; i < 6; i++) { ctx.globalAlpha = amt; ctx.drawImage(OFF, 0, 0); }
    // véu de luz muito leve acompanhando a faixa
    ctx.globalAlpha = 0.07 * amt;
    ctx.translate(540, 1010); ctx.rotate(-0.42); ctx.translate(-540, -1010);
    const gv = ctx.createLinearGradient(bx - 300, 0, bx + 300, 0);
    gv.addColorStop(0, 'rgba(207,227,255,0)'); gv.addColorStop(0.5, 'rgba(207,227,255,1)'); gv.addColorStop(1, 'rgba(207,227,255,0)');
    ctx.fillStyle = gv; ctx.fillRect(-W, -H, W * 3, H * 3);
    ctx.restore();
  }
  // degradês de leitura em cima e embaixo
  let g = ctx.createLinearGradient(0, 300, 0, 760);
  g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  g = ctx.createLinearGradient(0, 1180, 0, 1480);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.92)');
  ctx.fillStyle = g; ctx.fillRect(0, 1180, W, H);

  // texto
  const kick = springU(u, 29.9, SPRING.gentle);
  ctx.save(); ctx.globalAlpha = clamp(kick * 1.5);
  text(ctx, 'E agora tem', X0 + 2, 330 + (1 - kick) * 30, font(46, 600, UI), C.muted);
  ctx.restore();
  const S = 196;
  const wl = maskWord(ctx, 'LAVAGEM', X0 - 4, 330 + S * 0.86, S, 800, DISPLAY, C.text, 31.6, Infinity, u);
  // etiqueta "Novo" (a mesma do site)
  const tp = springU(u, 32.6, SPRING.bouncy);
  if (tp > 0) {
    const tx = X0 + wl + 26, ty = 330 + S * 0.86 - 118;
    ctx.save(); ctx.translate(tx + 70, ty + 30); ctx.scale(tp, tp); ctx.translate(-tx - 70, -ty - 30);
    rrect(ctx, tx, ty, 140, 60, 30); ctx.fillStyle = C.red; ctx.fill();
    text(ctx, 'NOVO', tx + 70, ty + 42, font(32, 700, UI), '#fff', 'center', 3);
    ctx.restore();
  }
  const S2 = 104, yb = 1408;
  const ws = maskWord(ctx, 'SIMPLES', X0, yb, S2, 800, DISPLAY, C.text, 33.3, Infinity, u);
  const sl = maskWord(ctx, '/', X0 + ws + 26, yb, S2, 800, DISPLAY, C.red, 34.3, Infinity, u);
  maskWord(ctx, 'COMPLETA', X0 + ws + sl + 52, yb, S2, 800, DISPLAY, C.text, 34.8, Infinity, u);
  const ma = springU(u, 36.6, SPRING.gentle);
  if (ma > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ma * 1.4);
    text(ctx, 'do jeito que seu carro merece', X0 + 2, 1468 + (1 - ma) * 24, font(42, 600, UI), C.muted);
    ctx.restore();
  }
}

function drops(ctx, u) {
  const a = smooth(30.6, 31.6, u);
  if (a <= 0) return;
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const r = mulberry32(1000 + i * 77);
    const x = 40 + r() * (W - 80), y0 = 640 + r() * 700, rad = 3 + r() * 7;
    const start = 30 + r() * 6, speed = 18 + r() * 60;
    const t = Math.max(0, u - start);
    const y = y0 + speed * t * t * 0.5;
    const life = smooth(start, start + 0.4, u) * (1 - smooth(start + 3.5, start + 4.5, u));
    if (life <= 0 || y > 1500) continue;
    ctx.globalAlpha = a * life * 0.75;
    const g = ctx.createRadialGradient(x - rad * 0.3, y - rad * 0.3, 0, x, y, rad);
    g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, `rgba(${XEN},0.35)`); g.addColorStop(1, 'rgba(207,227,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, rad * 0.8, rad, 0, 0, Math.PI * 2); ctx.fill();
    if (t > 0) {
      const tail = ctx.createLinearGradient(0, y - speed * t * 0.6, 0, y);
      tail.addColorStop(0, 'rgba(207,227,255,0)'); tail.addColorStop(1, 'rgba(207,227,255,0.25)');
      ctx.fillStyle = tail; ctx.fillRect(x - rad * 0.25, y - speed * t * 0.6, rad * 0.5, speed * t * 0.6);
    }
  }
  ctx.restore();
}

// =============================================================== S5 site no celular (u 40..52)
const CSS = 3;                       // capturas a 3x (390x844 css)
const SCREEN_W = 540, SCREEN_H = SCREEN_W * 844 / 390;
const BTN = { add0: [104.5, 460], add3: [285.5, 827], cart: [294, 32], wa: [195.5, 762] };
const SCROLL_TO = 4294;              // scrollY do m_grid

function screenContent(ctx, u, IMG, k) {
  // k = px de tela por px css. Desenha a tela inteira (0..390 x 0..844 css) já escalada.
  const draw = (img, sy = 0) => ctx.drawImage(img, 0, sy * CSS, 390 * CSS, 844 * CSS, 0, 0, 390 * k, 844 * k);
  const sc = easeIO(prog(u, 41.1, 43.5)) * SCROLL_TO;
  if (u < 43.5) {
    if (sc < 1) draw(IMG.mHero);
    else {
      draw(IMG.mFull, sc);
      // cabeçalho fixo do site (fica sólido ao rolar)
      ctx.drawImage(IMG.mGrid, 0, 0, 390 * CSS, 64 * CSS, 0, 0, 390 * k, 64 * k);
    }
  }
  const xf = smooth(43.4, 43.75, u);
  if (u >= 43.4) {
    ctx.save(); ctx.globalAlpha = xf;
    draw(u < 44.3 ? IMG.mGrid : u < 45.1 ? IMG.mAdd1 : IMG.mAdd2);
    ctx.restore();
  }
  // gaveta do carrinho entra pela direita
  const dp = E.outCubic(prog(u, 46.0, 46.7));
  if (dp > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.55 * dp})`; ctx.fillRect(0, 0, 390 * k, 844 * k);
    ctx.translate((1 - dp) * 390 * k, 0);
    draw(IMG.mCart);
    ctx.restore();
  }
  // toques
  const taps = [[44.15, BTN.add0], [44.95, BTN.add3], [45.7, BTN.cart], [47.6, BTN.wa]];
  for (const [t0, [bx, by]] of taps) {
    const p = prog(u, t0, t0 + 0.9);
    if (p <= 0 || p >= 1) continue;
    const r = lerp(14, 60, E.outCubic(p)) * k;
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - p)})`;
    ctx.beginPath(); ctx.arc(bx * k, by * k, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - p)})`; ctx.lineWidth = 2.5 * k;
    ctx.beginPath(); ctx.arc(bx * k, by * k, r * 0.7, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // destaque no botão do WhatsApp quando a locução diz "WhatsApp"
  const wp = bump(u, 47.4, 1.0);
  if (wp > 0 && dp >= 1) {
    ctx.save();
    rrect(ctx, 21 * k - 6, 738 * k - 6, 349 * k + 12, 48 * k + 12, 30 * k);
    ctx.strokeStyle = `rgba(255,255,255,${0.85 * wp})`; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
}

function scenePhone(ctx, u, IMG) {
  fill(ctx, C.black);
  const bg = ctx.createRadialGradient(540, 1050, 0, 540, 1050, 950);
  bg.addColorStop(0, '#161b24'); bg.addColorStop(1, '#000');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // legenda (uma por frase da locução)
  const caps = [['ESCOLHA NO SITE', 41.0, 42.7], ['MONTE O CARRINHO', 43.5, 45.0], ['FINALIZE NO WHATSAPP', 45.8, 50.6]];
  for (const [s, a, b] of caps) {
    if (u < a - 0.1 || u > b + 0.7) continue;
    maskWord(ctx, s, 540, 352, 92, 800, DISPLAY, C.text, a, b, u, { align: 'center' });
  }

  // celular: entra girando de leve, assenta, e no fim recua
  const enter = springU(u, 39.5, { stiffness: 110, damping: 17 });
  const rot = lerp(0.12, 0, enter) + 0.012 * Math.sin(u * 0.6);
  const back = easeIO(prog(u, 50.4, 52));
  const sc = logZoom(1, 0.42, back);
  const px = 540 + (1 - enter) * 700, py = 405 + SCREEN_H / 2 - back * 120;
  const bez = 14;
  ctx.save();
  ctx.globalAlpha = 1 - smooth(51.3, 52, u);
  ctx.translate(px, py); ctx.rotate(rot); ctx.scale(sc, sc);
  // sombra/halo atrás do aparelho
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 80; ctx.shadowOffsetY = 40;
  rrect(ctx, -SCREEN_W / 2 - bez, -SCREEN_H / 2 - bez, SCREEN_W + bez * 2, SCREEN_H + bez * 2, 70);
  ctx.fillStyle = '#0d0f12'; ctx.fill(); ctx.restore();
  rrect(ctx, -SCREEN_W / 2 - bez, -SCREEN_H / 2 - bez, SCREEN_W + bez * 2, SCREEN_H + bez * 2, 70);
  ctx.strokeStyle = '#2a3039'; ctx.lineWidth = 3; ctx.stroke();
  // tela
  ctx.save();
  rrect(ctx, -SCREEN_W / 2, -SCREEN_H / 2, SCREEN_W, SCREEN_H, 56); ctx.clip();
  ctx.translate(-SCREEN_W / 2, -SCREEN_H / 2);
  screenContent(ctx, u, IMG, SCREEN_W / 390);
  ctx.restore();
  // reflexo no vidro
  const rg = ctx.createLinearGradient(-SCREEN_W / 2, -SCREEN_H / 2, SCREEN_W / 2, SCREEN_H / 2);
  rg.addColorStop(0, 'rgba(255,255,255,0.07)'); rg.addColorStop(0.35, 'rgba(255,255,255,0)');
  ctx.save(); rrect(ctx, -SCREEN_W / 2, -SCREEN_H / 2, SCREEN_W, SCREEN_H, 56); ctx.clip();
  ctx.fillStyle = rg; ctx.fillRect(-SCREEN_W / 2, -SCREEN_H / 2, SCREEN_W, SCREEN_H); ctx.restore();
  ctx.restore();
}

// =============================================================== S6 encerramento (u 52..60)
function sceneEnd(ctx, u, IMG) {
  fill(ctx, C.black);
  const lw = 900, lh = lw * IMG.logo.height / IMG.logo.width;
  const ly = 560, lx = 540 - lw / 2;
  // clarão horizontal na altura dos faróis da logo, depois a logo acende
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const fl = E.outExpo(prog(u, 51.8, 52.8)) * lerp(1, 0.25, easeIO(prog(u, 53, 55)));
  streak(ctx, 540, ly + lh * 0.69, lerp(120, 820, E.outExpo(prog(u, 51.8, 52.8))), 8, fl);
  ctx.restore();
  const zp = logZoom(1.05, 1, E.outCubic(prog(u, 52, 56)));
  ctx.save(); ctx.translate(540, ly + lh / 2); ctx.scale(zp, zp); ctx.translate(-540, -(ly + lh / 2));
  logoAt(ctx, IMG.logo, lx, ly, lw, prog(u, 52.0, 53.4), u);
  ctx.restore();

  const line1 = 'LED  ·  CLAREAMENTO  ·  LAVAGEM';
  const a1 = springU(u, 53.2, SPRING.gentle);
  if (a1 > 0) {
    ctx.save(); ctx.globalAlpha = clamp(a1 * 1.4);
    text(ctx, line1, 540, ly + lh + 110 + (1 - a1) * 26, font(36, 700, UI), C.text, 'center', 5);
    ctx.restore();
  }
  const a2 = springU(u, 54.0, SPRING.gentle);
  if (a2 > 0) {
    ctx.save(); ctx.globalAlpha = clamp(a2 * 1.4);
    text(ctx, 'Campo Formoso  ·  BA', 540, ly + lh + 176 + (1 - a2) * 26, font(42, 600, UI), C.muted, 'center');
    ctx.restore();
  }
  // chamada: @ e site, ou "Link na bio"
  const a3 = springU(u, 55.0, SPRING.gentle);
  if (a3 > 0) {
    ctx.save(); ctx.globalAlpha = clamp(a3 * 1.4);
    const y = 1330 + (1 - a3) * 30;
    if (END.handle) {
      text(ctx, END.handle, 540, y, font(104, 800, DISPLAY), C.text, 'center', 1);
      // traço vermelho que abre do centro, separando @ e site
      const rp = E.outCubic(prog(u, 55.3, 56.3));
      ctx.fillStyle = C.red; ctx.fillRect(540 - 90 * rp, y + 34, 180 * rp, 6);
      if (END.site) {
        const a4 = springU(u, 55.6, SPRING.gentle);
        ctx.globalAlpha = clamp(a3 * 1.4) * clamp(a4 * 1.4);
        text(ctx, END.site, 540, y + 108 + (1 - a4) * 20, font(46, 600, UI), C.xenon, 'center');
      }
    } else {
      ctx.font = font(44, 700, UI);
      const tw = ctx.measureText('Peça pelo WhatsApp  ·  link na bio').width + 80;
      rrect(ctx, 540 - tw / 2, y - 62, tw, 92, 46);
      ctx.fillStyle = C.red; ctx.fill();
      text(ctx, 'Peça pelo WhatsApp  ·  link na bio', 540, y, font(44, 700, UI), '#fff', 'center');
    }
    ctx.restore();
  }
}

// =============================================================== montagem
// Transições: S1→S2 mergulho no farol (corte no beat 8, o brilho atravessa);
// S2→S3 empurrão horizontal; S3→S4 empurrão vertical; S4→S5 empurrão horizontal com o celular;
// S5→S6 o celular recua e a logo acende no beat 52.
function draw(ctx, u, t, IMG) {
  if (u < 8) return sceneHook(ctx, u, IMG);
  if (u < 19.5) return sceneLeds(ctx, u, IMG);
  if (u < 20.5) {
    const p = easeIO(prog(u, 19.5, 20.5));
    ctx.save(); ctx.translate(-p * W, 0); sceneLeds(ctx, u, IMG); ctx.restore();
    ctx.save(); ctx.translate((1 - p) * W, 0); sceneFarol(ctx, u, IMG); ctx.restore();
    return;
  }
  if (u < 29.5) return sceneFarol(ctx, u, IMG);
  if (u < 30.5) {
    const p = easeIO(prog(u, 29.5, 30.5));
    ctx.save(); ctx.translate(0, -p * H); sceneFarol(ctx, u, IMG); ctx.restore();
    ctx.save(); ctx.translate(0, (1 - p) * H); sceneLavagem(ctx, u, IMG); ctx.restore();
    return;
  }
  if (u < 39.5) return sceneLavagem(ctx, u, IMG);
  if (u < 40.5) {
    const p = easeIO(prog(u, 39.5, 40.5));
    ctx.save(); ctx.translate(-p * W, 0); sceneLavagem(ctx, u, IMG); ctx.restore();
    ctx.save(); ctx.translate((1 - p) * W, 0); scenePhone(ctx, u, IMG); ctx.restore();
    return;
  }
  if (u < 52) return scenePhone(ctx, u, IMG);
  return sceneEnd(ctx, u, IMG);
}

M.film({
  fonts: [font(100, 800, DISPLAY), font(100, 700, DISPLAY), font(40, 500, UI), font(40, 600, UI), font(40, 700, UI)],
  images: {
    car: 'assets/img/hero-car.webp', antes: 'assets/img/farol-antes.webp', depois: 'assets/img/farol-depois.webp',
    logo: 'assets/logo/ilumicar_logo.jpg',
    p7: 'assets/products/p7.png', p15: 'assets/products/p15.png', p36: 'assets/products/p36.png',
    p14: 'assets/products/p14.png', p24: 'assets/products/p24.png', p11: 'assets/products/p11.png',
    mHero: 'assets/site/m_hero.png', mFull: 'assets/site/m_full.png', mGrid: 'assets/site/m_grid.png',
    mAdd1: 'assets/site/m_grid_added.png', mAdd2: 'assets/site/m_grid_added2.png', mCart: 'assets/site/m_cart.png',
  },
  hits: HITS,
  // menos subquadros onde nada corre; mais nas transições rápidas
  samples: (t) => {
    const u = t * 2;
    const fast = [[6.8, 8.6], [19.4, 20.6], [29.4, 30.6], [39.4, 40.8], [41.1, 43.6], [51.8, 53]];
    return fast.some(([a, b]) => u >= a && u <= b) ? 12 : 6;
  },
  init() {
    // grão de filme: 4 texturas com semente fixa, escolhidas pelo número do quadro
    for (let s = 0; s < 4; s++) {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const x = c.getContext('2d'); const d = x.createImageData(256, 256); const r = mulberry32(91 + s);
      for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - 0.5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); GRAIN.push(c);
    }
  },
  post(ctx, u, t) {
    // vinheta suave + grão
    const v = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const g = GRAIN[Math.floor(t * 30) % 4];
    ctx.save(); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = ctx.createPattern(g, 'repeat'); ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
  draw,
});

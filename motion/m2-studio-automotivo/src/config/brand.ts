// Identidade visual centralizada — altere aqui cores e fontes do vídeo inteiro.
export const C = {
  ink: "#0A0A0A",
  ink2: "#121212",
  gold: "#D4AF37",
  goldDeep: "#8A6A1E",
  goldLight: "#F2DC93",
  silver: "#C0C0C0",
  paper: "#F5F5F7",
  muted: "#8E8E93",
} as const;

export const GOLD_GRADIENT = `linear-gradient(100deg, ${C.goldDeep} 0%, ${C.gold} 38%, ${C.goldLight} 52%, ${C.gold} 66%, ${C.goldDeep} 100%)`;
export const SILVER_GRADIENT = `linear-gradient(100deg, #7d7d82 0%, #e9e9ee 45%, #ffffff 52%, #b9b9be 70%, #6e6e73 100%)`;

export const FONT_DISPLAY = "Manrope, sans-serif";
export const FONT_UI = "Inter, sans-serif";

// Layout base: 1080×1920. O render 4K usa --scale=2.
export const W = 1080;
export const H = 1920;
export const FPS = 60;

// Áreas seguras do Instagram Reels (em px na base 1080×1920).
export const SAFE = { top: 250, bottom: 420, left: 80, right: 140 } as const;

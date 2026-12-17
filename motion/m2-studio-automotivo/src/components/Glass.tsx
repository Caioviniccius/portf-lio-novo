import React from "react";
import { C, FONT_DISPLAY } from "../config/brand";

/** Pílula de vidro com borda de luz — base para tags de serviço. */
export const GlassPill: React.FC<{
  children: React.ReactNode;
  dark?: boolean;
  size?: number;
  dot?: boolean;
  style?: React.CSSProperties;
}> = ({ children, dark = true, size = 40, dot = true, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.45,
      padding: `${size * 0.42}px ${size * 0.8}px ${size * 0.42}px ${size * 0.6}px`,
      borderRadius: 999,
      fontFamily: FONT_DISPLAY,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: "-0.02em",
      color: dark ? C.paper : C.ink,
      background: dark
        ? "linear-gradient(180deg, rgba(255,255,255,0.13) 0%, rgba(255,255,255,0.04) 100%)"
        : "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(240,240,244,0.75) 100%)",
      boxShadow: dark
        ? "inset 0 1.5px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(212,175,55,0.25), 0 0 0 1.5px rgba(255,255,255,0.09), 0 30px 60px rgba(0,0,0,0.45)"
        : "inset 0 1.5px 0 #fff, 0 0 0 1.5px rgba(10,10,10,0.06), 0 24px 50px rgba(0,0,0,0.12)",
      backdropFilter: "blur(24px)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {dot ? (
      <span
        style={{
          width: size * 0.32,
          height: size * 0.32,
          borderRadius: 99,
          background: `radial-gradient(circle at 35% 30%, ${C.goldLight}, ${C.gold} 45%, ${C.goldDeep})`,
          boxShadow: `0 0 ${size * 0.4}px rgba(212,175,55,0.7)`,
          flex: "none",
        }}
      />
    ) : null}
    {children}
  </div>
);

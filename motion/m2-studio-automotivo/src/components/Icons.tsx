import React from "react";

/** Ícones de linha próprios (não usam marcas registradas). */
export const IconChat: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 5a19 19 0 0 0-16.4 28.6L5 43l9.7-2.5A19 19 0 1 0 24 5z" />
    <path d="M17.5 15.5c.6-1 1.8-1 2.3 0l1.6 3.3c.3.7.1 1.4-.4 1.9l-1.2 1.1a12 12 0 0 0 6 6l1.1-1.2c.5-.5 1.3-.7 1.9-.4l3.3 1.6c1 .5 1 1.7 0 2.3-1.6 1-3.5 1.3-5.4.6a17 17 0 0 1-9.4-9.4c-.6-1.9-.4-3.8.6-5.4z" />
  </svg>
);
export const IconCamera: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6}>
    <rect x="6" y="6" width="36" height="36" rx="11" />
    <circle cx="24" cy="24" r="8.5" />
    <circle cx="34.5" cy="13.5" r="1.8" fill={color} stroke="none" />
  </svg>
);
export const IconPin: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinejoin="round">
    <path d="M24 44s14-13.2 14-24a14 14 0 1 0-28 0c0 10.8 14 24 14 24z" />
    <circle cx="24" cy="20" r="5" />
  </svg>
);
export const IconSeat: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 6h8a3 3 0 0 1 3 3l-1.5 18H15L13 9a3 3 0 0 1 3-3z" />
    <path d="M12 27h20a4 4 0 0 1 4 4v3H10v-3a2 2 0 0 1 2-4z" />
    <path d="M14 34v8M32 34v8" />
  </svg>
);
export const IconAir: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round">
    <path d="M6 17h24a6 6 0 1 0-6-6" />
    <path d="M6 25h32a5 5 0 1 1-5 5" />
    <path d="M6 33h16" />
  </svg>
);
export const IconEngine: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round">
    <path d="M10 18h6l3-4h10l3 4h4v6h4v-4h3v14h-3v-4h-4v6H20l-4-4h-6z" />
    <path d="M5 22v10M10 18v18" />
  </svg>
);
export const IconLight: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 10c-9 0-14 6-14 14s5 14 14 14c3 0 4-6 4-14s-1-14-4-14z" />
    <path d="M33 14l9-3M34 24h9M33 34l9 3" />
  </svg>
);

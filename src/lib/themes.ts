export const THEMES = {
  pink: { from: "#f9b4d6", to: "#d2389c", dark: "#9c1a73", tint: "#fbe4f0" },
  teal: { from: "#86ecd0", to: "#14b78c", dark: "#08785f", tint: "#d8f7ed" },
  orange: { from: "#ffcb94", to: "#f0713b", dark: "#bd4417", tint: "#fde8d6" },
  blue: { from: "#a6c6ff", to: "#4b6ff0", dark: "#2a40bd", tint: "#dfe9ff" },
  green: { from: "#b9eba0", to: "#45b960", dark: "#1f8038", tint: "#e3f8d9" },
  purple: { from: "#cdb4ff", to: "#8250e6", dark: "#5524b3", tint: "#ebe1ff" },
  yellow: { from: "#ffe9a0", to: "#f6b92b", dark: "#c2850a", tint: "#fff3cc" },
  cyan: { from: "#a3eaf7", to: "#27a9d6", dark: "#126f93", tint: "#d9f4fb" },
} as const;

export type ThemeKey = keyof typeof THEMES;
export const THEME_KEYS = Object.keys(THEMES) as ThemeKey[];

export function getTheme(key: string) {
  return THEMES[key as ThemeKey] ?? THEMES.pink;
}

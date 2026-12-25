import { Platform } from "react-native";

// ShareMeal Design System
// App: ShareMeal
// Tagline: Sharing Food. Saving Lives.

export const Colors = {
  light: {
    // Brand
    primary: "#10B981",
    primaryDark: "#059669",
    primaryLight: "#D1FAE5",

    // Backgrounds
    background: "#F8FAFC",
    card: "#FFFFFF",

    // Text
    text: "#0F172A",
    textSecondary: "#64748B",
    textLight: "#94A3B8",

    // UI
    border: "#E2E8F0",
    icon: "#64748B",

    // Status
    success: "#10B981",
    error: "#EF4444",
    warning: "#F59E0B",

    // Navigation
    tint: "#10B981",
    tabIconDefault: "#94A3B8",
    tabIconSelected: "#10B981",
  },

  dark: {
    primary: "#10B981",
    primaryDark: "#059669",
    primaryLight: "#064E3B",

    background: "#0F172A",
    card: "#1E293B",

    text: "#F8FAFC",
    textSecondary: "#CBD5E1",
    textLight: "#94A3B8",

    border: "#334155",
    icon: "#CBD5E1",

    success: "#10B981",
    error: "#EF4444",
    warning: "#F59E0B",

    tint: "#10B981",
    tabIconDefault: "#64748B",
    tabIconSelected: "#10B981",
  },
};

// Typography
export const Typography = {
  h1: 32,
  h2: 26,
  h3: 22,
  h4: 18,

  body: 16,
  bodySmall: 14,
  caption: 12,

  button: 16,
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Border Radius
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

// Shadows
export const Shadows = {
  card: {
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
};

// Font configuration
export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },

  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },

  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
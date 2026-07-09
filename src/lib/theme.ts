// Centralized theme color references using CSS variables
// Import this hook in any component to get theme-aware colors

export const t = {
  // Surfaces
  surface:        "var(--surface)",
  surfaceCard:    "var(--surface-card)",
  surfaceRaised:  "var(--surface-raised)",
  surfaceInput:   "var(--surface-input)",
  surfaceNav:     "var(--surface-nav)",

  // Borders
  border:         "var(--border)",
  borderSubtle:   "var(--border-subtle)",

  // Text
  textPrimary:    "var(--text-primary)",
  textSecondary:  "var(--text-secondary)",
  textMuted:      "var(--text-muted)",

  // Cards
  cardBg:         "var(--card-bg)",

  // Brand
  brand:          "#29a3f5",
  brandPurple:    "#a78bfa",
  brandGreen:     "#34d399",
  brandAmber:     "#f59e0b",
  brandRed:       "#ef4444",
} as const;

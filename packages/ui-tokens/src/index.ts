export const colors = {
  coral: {
    DEFAULT: 'var(--coral)',
    hover: 'var(--coral-hover)',
    button: 'var(--coral-button)',
    'button-hover': 'var(--coral-button-hover)',
    glow: 'var(--coral-glow)',
    subtle: 'var(--coral-subtle)',
  },
  /** Coral legible como texto sobre el fondo de cada tema. */
  accent: 'var(--accent)',
  /** Texto sobre coral: el blanco no llega a 4.5:1. */
  'on-coral': '#ffffff',
  /** Materiales fijos: el dorsal de papel y el marcador no cambian con el tema. */
  paper: '#ffffff',
  ink: '#111111',
  led: { DEFAULT: '#ff6b5f', bg: '#0b0c0d' },
  olive: {
    DEFAULT: 'var(--olive)',
    dark: 'var(--olive-dark)',
    subtle: 'var(--olive-subtle)',
  },
  bg: {
    primary: 'var(--bg-primary)',
    secondary: 'var(--bg-secondary)',
    card: 'var(--bg-card)',
    elevated: 'var(--bg-elevated)',
  },
  text: {
    primary: 'var(--text-primary)',
    secondary: 'var(--text-secondary)',
    muted: 'var(--text-muted)',
  },
  border: {
    DEFAULT: 'var(--border)',
    hover: 'var(--border-hover)',
  },
} as const;

export const radius = {
  sm: '4px',
  md: '6px',
  lg: '10px',
  xl: '16px',
} as const;

export const fonts = {
  sans: 'var(--font-onest)',
  mono: 'var(--font-space-mono)',
  led: 'var(--font-doto)',
  /** Titulares de la marca: Anybody al 75 % de ancho. */
  brand: 'var(--font-anybody)',
} as const;

export const shadows = {
  card: 'var(--shadow-card)',
  elevated: 'var(--shadow-elevated)',
} as const;

export const transitions = {
  DEFAULT: '0.3s cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

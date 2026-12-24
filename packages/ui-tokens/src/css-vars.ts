export const cssVarsLight = `
  --bg-primary: #f4f4f2;
  --bg-secondary: #ffffff;
  --bg-card: #ffffff;
  --bg-elevated: #e9e9e6;
  --text-primary: #111111;
  --text-secondary: #3f3f3c;
  --text-muted: #5a5a56;
  --coral: #e63b2e;
  --coral-hover: #ef5a4e;
  --coral-glow: rgba(230, 59, 46, 0.2);
  --coral-subtle: rgba(230, 59, 46, 0.1);
  --accent: #b3261e;
  --olive: #33572b;
  --olive-dark: #2c4a25;
  --olive-subtle: rgba(74, 124, 63, 0.14);
  --border: rgba(17, 17, 17, 0.2);
  --border-hover: rgba(17, 17, 17, 0.4);
  --shadow-card: 0 1px 0 rgba(17, 17, 17, 0.12);
  --shadow-elevated: 0 12px 40px rgba(17, 17, 17, 0.16);
`;

/** Modo oscuro: solo se aplica con `prefers-color-scheme: dark`. Espejo de `apps/web/app/globals.css`. */
export const cssVarsDark = `
  --bg-primary: #111111;
  --bg-secondary: #1a1514;
  --bg-card: #1a1514;
  --bg-elevated: #2a2322;
  --text-primary: #fef7f5;
  --text-secondary: #d5cecd;
  --text-muted: #b3acab;
  --coral: #e63b2e;
  --coral-hover: #ef5a4e;
  --coral-glow: rgba(230, 59, 46, 0.3);
  --coral-subtle: rgba(230, 59, 46, 0.16);
  --accent: #f89081;
  --olive: #34c79a;
  --olive-dark: #009b73;
  --olive-subtle: rgba(0, 155, 115, 0.2);
  --border: rgba(254, 247, 245, 0.18);
  --border-hover: rgba(254, 247, 245, 0.4);
  --shadow-card: 0 1px 0 rgba(0, 0, 0, 0.6);
  --shadow-elevated: 0 12px 40px rgba(0, 0, 0, 0.6);
`;

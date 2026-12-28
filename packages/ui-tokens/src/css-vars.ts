export const cssVarsLight = `
  --bg-primary: #fef7f5;
  --bg-secondary: #ffffff;
  --bg-card: #ffffff;
  --bg-elevated: #ede6e5;
  --text-primary: #111111;
  --text-secondary: #4a4544;
  --text-muted: #686261;
  --coral: #e63b2e;
  --coral-hover: #ef5a4e;
  --coral-glow: rgba(230, 59, 46, 0.2);
  --coral-subtle: rgba(230, 59, 46, 0.1);
  --accent: #a7281e;
  --olive: #00704f;
  --olive-dark: #005c41;
  --olive-subtle: rgba(0, 155, 115, 0.14);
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

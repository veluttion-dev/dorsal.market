import type { ReactNode } from 'react';
import messages from '../messages/es.json';

type Messages = Record<string, unknown>;

function resolve(obj: Messages, key: string): string | undefined {
  const parts = key.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Messages)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

/** Mínimo de ICU `{n, plural, =0 {…} one {…} other {…}}`: lo justo para que los textos con plural se lean en los tests. */
function plural(message: string, params: Record<string, unknown>): string {
  return message.replace(
    /\{(\w+), plural, ((?:[=\w]+ \{[^}]*\} ?)+)\}/g,
    (_, name, body: string) => {
      const count = Number(params[name]);
      const options = new Map<string, string>();
      for (const match of body.matchAll(/([=\w]+) \{([^}]*)\}/g))
        options.set(match[1] ?? '', match[2] ?? '');
      const chosen =
        options.get(`=${count}`) ??
        options.get(count === 1 ? 'one' : 'other') ??
        options.get('other') ??
        '';
      return chosen.replace(/#/g, String(count));
    },
  );
}

function makeT(namespace?: string) {
  return (key: string, params?: Record<string, unknown>): string => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    const val = resolve(messages as Messages, fullKey) ?? key;
    if (!params) return val;
    return plural(val, params).replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''));
  };
}

export const useTranslations = (namespace?: string) => makeT(namespace);

export function NextIntlClientProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export const useLocale = () => 'es';
export const useNow = () => new Date();
export const useTimeZone = () => 'Europe/Madrid';

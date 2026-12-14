'use client';
import { parseBackendDate } from '@/features/transactions/lib/labels';
import { useEffect, useState } from 'react';

function format(ms: number) {
  const seconds = Math.floor(ms / 1000);
  const two = (value: number) => String(value).padStart(2, '0');
  return `${Math.floor(seconds / 86400)}d ${two(Math.floor(seconds / 3600) % 24)}:${two(
    Math.floor(seconds / 60) % 60,
  )}:${two(seconds % 60)}`;
}

/**
 * Cuenta atrás del plazo, en cifras de marcador. Es un adorno de la frase que da la fecha,
 * así que no la leen los lectores de pantalla. Vencido el plazo, desaparece.
 */
export function Countdown({ until }: { until: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (now === null) return null;
  const left = parseBackendDate(until).getTime() - now;
  if (left <= 0) return null;

  return (
    <p
      aria-hidden="true"
      className="rounded-md bg-led-bg px-4 py-3 text-center font-led text-3xl font-black tabular-nums text-led sm:text-5xl"
    >
      {format(left)}
    </p>
  );
}

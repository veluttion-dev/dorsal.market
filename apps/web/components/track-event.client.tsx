'use client';
import { trackEvent } from '@/lib/track';
import type { UsageEventName } from '@dorsal/api-client';
import { useEffect, useRef } from 'react';

/** Cuenta una vista al montar; una sola vez aunque el efecto se repita. */
export function TrackEvent({ event }: { event: UsageEventName }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackEvent(event);
  }, [event]);
  return null;
}

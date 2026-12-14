'use client';
import * as React from 'react';

type ViewTransitionProps = {
  name: string;
  default: 'none';
  share: 'auto';
  children: React.ReactNode;
};

// Solo lo trae el React que empaqueta Next; en los tests (React estable) no existe.
const ViewTransition = (
  React as unknown as { ViewTransition?: React.ComponentType<ViewTransitionProps> }
).ViewTransition;

/** La tarjeta del listado viaja hasta el dorsal de la ficha. */
export function BibTransition({ id, children }: { id: string; children: React.ReactNode }) {
  if (!ViewTransition) return children;
  return (
    <ViewTransition name={`bib-${id}`} default="none" share="auto">
      {children}
    </ViewTransition>
  );
}

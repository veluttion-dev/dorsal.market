'use client';
import * as React from 'react';

type ViewTransitionProps = {
  name?: string;
  default?: string;
  enter?: string;
  exit?: string;
  children: React.ReactNode;
};

// Solo lo trae el React que empaqueta Next; en los tests (React estable) no existe.
const ViewTransition = (
  React as unknown as { ViewTransition?: React.ComponentType<ViewTransitionProps> }
).ViewTransition;

/**
 * El contenido de cada página entra con un fundido corto y sale igual; la barra y el pie no se
 * mueven. Los dorsales con nombre propio (`BibTransition`) siguen viajando de la lista a la ficha.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  if (!ViewTransition) return children;
  return (
    <ViewTransition name="page" default="none" enter="page-enter" exit="page-exit">
      {children}
    </ViewTransition>
  );
}

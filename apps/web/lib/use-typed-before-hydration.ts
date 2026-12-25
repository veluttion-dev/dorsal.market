import { useEffect, useRef } from 'react';

/**
 * El HTML del servidor ya deja escribir antes de que React hidrate, y ese `change` se pierde: el campo
 * muestra lo escrito pero el filtro no se aplica. Al montar se recoge lo que haya en el campo.
 */
export function useTypedBeforeHydration<T extends HTMLInputElement | HTMLSelectElement>(
  value: string,
  onTyped: (typed: string) => void,
) {
  const ref = useRef<T>(null);
  const initial = useRef({ value, onTyped });

  useEffect(() => {
    const typed = ref.current?.value;
    if (typed !== undefined && typed !== initial.current.value) initial.current.onTyped(typed);
  }, []);

  return ref;
}

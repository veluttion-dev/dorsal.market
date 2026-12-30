// Los esquemas de `@dorsal/schemas` traen sus mensajes en español: aquí se reconocen por
// su plantilla y se pintan en el idioma elegido. Lo que no se reconoce se muestra tal cual.
export const VALIDATION_SOURCES = {
  required: 'Este campo es obligatorio',
  invalid_value: 'Valor no válido',
  min_chars: 'Debe tener al menos {n} caracteres',
  max_chars: 'Debe tener como máximo {n} caracteres',
  min_number: 'Debe ser mayor o igual que {n}',
  max_number: 'Debe ser menor o igual que {n}',
  email: 'Introduce un email válido',
  url: 'Introduce una URL válida',
  uuid: 'Identificador no válido',
  format: 'Formato no válido',
  option: 'Selecciona una opción válida',
  phone: 'Introduce un teléfono válido: de 9 a 15 dígitos, por ejemplo +34 600 123 456',
  bib_digits: 'El dorsal solo admite números (hasta 10 cifras)',
  price_min: 'El precio mínimo es 0,50 €',
  price_max: 'El precio máximo es 999.999,99 €',
  price_decimals: 'El precio admite como mucho dos decimales',
  shirt_conflict: 'No puedes usar una talla fija y solicitar talla al comprador',
  shirt_missing: 'La talla fija requiere que el dorsal incluya camiseta',
  race_name: 'Introduce el nombre de la carrera',
  race_date: 'Introduce la fecha de la carrera',
  location: 'Introduce la ubicación',
  distance: 'Selecciona una distancia',
  included_items: 'Indica que incluye el dorsal',
  price: 'Introduce un precio válido',
  race_too_close: 'La carrera tiene que ser dentro de al menos 3 días',
  contact: 'Introduce un teléfono o un email de contacto',
  dispute_max: 'El mensaje admite como máximo {n} caracteres',
} as const;

const PATTERNS = Object.entries(VALIDATION_SOURCES).map(([key, source]) => {
  const escaped = source.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace('{n}', '([\\d.,]+)');
  return [key, new RegExp(`^${escaped}$`)] as const;
});

/** `t` es `useTranslations('validation')`. */
export function translateValidation(
  message: string,
  t: (key: string, values?: Record<string, string>) => string,
) {
  for (const [key, pattern] of PATTERNS) {
    const match = message.match(pattern);
    if (match) return match[1] === undefined ? t(key) : t(key, { n: match[1] });
  }
  return message;
}

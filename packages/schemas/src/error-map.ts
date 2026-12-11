import { z } from 'zod';

// Mensajes por defecto en español para los esquemas sin mensaje propio. Los mensajes
// explícitos de cada esquema tienen prioridad sobre este mapa.
export const spanishErrorMap: z.ZodErrorMap = (issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      return {
        message: issue.received === 'undefined' ? 'Este campo es obligatorio' : 'Valor no válido',
      };
    case z.ZodIssueCode.too_small:
      if (issue.type === 'string') {
        return { message: `Debe tener al menos ${issue.minimum} caracteres` };
      }
      if (issue.type === 'number') {
        return { message: `Debe ser mayor o igual que ${issue.minimum}` };
      }
      return { message: ctx.defaultError };
    case z.ZodIssueCode.too_big:
      if (issue.type === 'string') {
        return { message: `Debe tener como máximo ${issue.maximum} caracteres` };
      }
      if (issue.type === 'number') {
        return { message: `Debe ser menor o igual que ${issue.maximum}` };
      }
      return { message: ctx.defaultError };
    case z.ZodIssueCode.invalid_string:
      if (issue.validation === 'email') return { message: 'Introduce un email válido' };
      if (issue.validation === 'url') return { message: 'Introduce una URL válida' };
      if (issue.validation === 'uuid') return { message: 'Identificador no válido' };
      if (issue.validation === 'regex') return { message: 'Formato no válido' };
      return { message: ctx.defaultError };
    case z.ZodIssueCode.invalid_enum_value:
      return { message: 'Selecciona una opción válida' };
    default:
      return { message: ctx.defaultError };
  }
};

/** Instala `spanishErrorMap` como mapa de errores global de zod. */
export function installSpanishErrorMap(): void {
  z.setErrorMap(spanishErrorMap);
}

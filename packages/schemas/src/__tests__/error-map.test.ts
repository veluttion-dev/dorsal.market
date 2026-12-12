import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { installSpanishErrorMap, spanishErrorMap } from '../error-map';

const firstMessage = (schema: z.ZodTypeAny, value: unknown) => {
  const result = schema.safeParse(value, { errorMap: spanishErrorMap });
  if (result.success) throw new Error('expected a validation error');
  return result.error.issues[0]?.message;
};

describe('spanishErrorMap', () => {
  it('translates a missing required field', () => {
    expect(firstMessage(z.object({ name: z.string() }), {})).toBe('Este campo es obligatorio');
  });

  it('translates a wrong type', () => {
    expect(firstMessage(z.string(), 42)).toBe('Valor no válido');
  });

  it('translates string length limits', () => {
    expect(firstMessage(z.string().min(3), 'ab')).toBe('Debe tener al menos 3 caracteres');
    expect(firstMessage(z.string().max(5), 'abcdef')).toBe('Debe tener como máximo 5 caracteres');
  });

  it('translates number limits', () => {
    expect(firstMessage(z.number().min(14), 10)).toBe('Debe ser mayor o igual que 14');
    expect(firstMessage(z.number().max(120), 121)).toBe('Debe ser menor o igual que 120');
  });

  it('translates string formats', () => {
    expect(firstMessage(z.string().email(), 'ana@')).toBe('Introduce un email válido');
    expect(firstMessage(z.string().url(), 'no-url')).toBe('Introduce una URL válida');
    expect(firstMessage(z.string().uuid(), 'abc')).toBe('Identificador no válido');
    expect(firstMessage(z.string().regex(/^\d+$/), 'a1')).toBe('Formato no válido');
  });

  it('translates enum values', () => {
    expect(firstMessage(z.enum(['S', 'M', 'L']), 'XXL')).toBe('Selecciona una opción válida');
  });

  it('falls back to the zod default for array limits and other issues', () => {
    expect(firstMessage(z.array(z.string()).min(1), [])).toBe(
      'Array must contain at least 1 element(s)',
    );
    expect(firstMessage(z.literal('x'), 'y')).toBe('Invalid literal value, expected "x"');
  });

  it('keeps explicit schema messages over the map', () => {
    expect(firstMessage(z.string().min(3, 'Mensaje propio'), 'a')).toBe('Mensaje propio');
  });
});

describe('installSpanishErrorMap', () => {
  afterEach(() => {
    z.setErrorMap(z.defaultErrorMap);
  });

  it('installs the map globally', () => {
    installSpanishErrorMap();

    const result = z.string().min(2).safeParse('a');

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Debe tener al menos 2 caracteres');
    }
  });
});

# Guion: 10 conversaciones con corredores

**Pendiente de hacer.** Anotar en [`entrevistas.csv`](entrevistas.csv), una fila por persona.

## Qué queremos saber

Si el pago fue un problema real para quien compró o vendió un dorsal, o si lo difícil fue otra cosa, como encontrar a la otra persona.

## Con quién hablar

- 5 personas que compraron y 5 que vendieron o cedieron un dorsal en 2026. También valen las que lo intentaron y no pudieron: buscar al menos 2.
- Como mucho 3 del mismo club y como mucho 3 de la misma carrera.
- No contar a amigos que ya conozcan Kmbio: tienden a dar la razón.

Dónde encontrarlas: clubes, grupos de entrenamiento y ferias del corredor.

## Para pedir la charla

> Hola, estoy investigando cómo se pasan dorsales los corredores cuando alguien no puede ir a una carrera. ¿Compraste, vendiste o cediste alguno en 2026? Me ayudaría mucho que me contaras cómo fue, 15 minutos. No vendo nada.

## Preguntas, en este orden

**No mencionar Kmbio, la custodia ni las estafas antes de la pregunta 8.** Si se nombra el problema, la respuesta ya no cuenta.

1. Cuéntame la última vez que compraste, vendiste o cediste un dorsal. ¿Qué carrera era?
2. ¿Cómo encontraste a la otra persona? ¿Cuánto tardaste?
3. ¿Cómo pagaste o cobraste? ¿En qué momento, antes o después del cambio de nombre?
4. ¿Cómo se hizo el cambio de titular?
5. ¿Qué fue lo más difícil?
6. ¿Hubo algún momento en que estuvieras a punto de dejarlo? ¿Por qué?
7. ¿Qué otras webs, grupos o personas probaste?
8. Si no ha salido el pago: ¿te preocupó algo del dinero? ¿Qué hiciste?
9. Si te pasara mañana, ¿qué harías?

Para profundizar: «¿y qué hiciste entonces?», «¿me pones un ejemplo?».

**Evitar:** «¿usarías una web que…?», «¿pagarías 4,90 €?». La gente dice que sí por cortesía. Interesa lo que hizo y lo que pagó.

## Cómo anotar

| Columna | Qué poner |
| --- | --- |
| `id` | E1, E2… Nunca el nombre |
| `fecha` | AAAA-MM-DD |
| `papel` | `compra`, `vende` o `cede` |
| `carrera` | Nombre y año |
| `resultado` | `completado`, `sin_cambio` (corrió o cedió sin cambiar el nombre) o `no_logrado` |
| `canal` | `club`, `whatsapp`, `foro`, `web`, `organizacion` u `otro` |
| `quien_cobro` | `corredor`, `organizacion`, `gratis`, `no_llego` o `no_sabe` |
| `momento_pago` | `antes_del_cambio`, `despues_del_cambio` o `no_aplica` |
| `precio_eur` | Lo que pagó o cobró, sin el símbolo |
| `mas_dificil` | Respuesta a la pregunta 5, en pocas palabras |
| `pago_espontaneo` | `si` solo si habló del pago como problema en las preguntas 5 a 7, sin que lo nombraras |
| `pago_preguntado` | `si` si solo apareció en la pregunta 8 |
| `que_hizo` | Cómo lo resolvió |
| `frase` | Una frase literal corta, sin datos personales |

La pregunta 3 habla del pago, así que describirlo ahí no cuenta. Cuenta que lo señale como dificultad.

**Datos personales:** no anotar nombres, teléfonos ni correos en este archivo, que se guarda en el repositorio. No grabar sin permiso.

## Qué decidir con las 10

| Resultado | Decisión |
| --- | --- |
| 3 o más con `pago_espontaneo = si` | Enviar el [correo](correo-organizaciones.md) y seguir con la idea de la custodia |
| Menos de 3, y lo más repetido es encontrar a la otra persona | Dejar la custodia como extra y estudiar cómo conseguir vendedores |
| Menos de 3, y lo más repetido es el trámite | Estudiar una guía de plazos y pasos por carrera |
| Menos de 3 y sin problema repetido | Parar |

El umbral de 3 es mío, sin referencia externa. Con 10 personas esto orienta, no demuestra: cambiadlo ahora si no convence, no después de ver las respuestas.

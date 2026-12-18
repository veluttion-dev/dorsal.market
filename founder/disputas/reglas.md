# Reglas de KMBIO para disputas (tal y como funciona hoy la app)

- El comprador reserva el dorsal 30 minutos y paga con tarjeta (Stripe): precio del vendedor + 0,50 € de gestión que paga el comprador. KMBIO retiene el dinero.
- El vendedor recibe los datos del comprador y tiene **7 días** para hacer el cambio de titular con la organización y **subir una prueba** (imagen). Si no la sube a tiempo, el dinero se devuelve al comprador automáticamente.
- Tras la prueba, el comprador tiene **5 días** para confirmar o abrir una disputa. Si no hace nada, el pago se libera al vendedor automáticamente.
- Mientras hay una disputa abierta, el dinero sigue retenido.
- La disputa tiene un chat entre comprador, vendedor y Administración, con imágenes adjuntas (PNG/JPEG/WEBP/GIF).
- El administrador ve: carrera, dorsal, importe, estado, comprador, vendedor, la prueba del vendedor y la conversación.
- El administrador solo puede dictar **una de dos resoluciones**, con notas obligatorias que se envían a las dos partes, y **no se pueden deshacer**:
  1. **Reembolsar al comprador**: se devuelve el importe íntegro al comprador; la operación pasa a «Reembolsada».
  2. **Liberar el pago al vendedor**: se transfiere el pago al vendedor; la operación pasa a «Pago liberado».
- No existen hoy: reembolsos parciales, penalizaciones, bloqueo de usuarios desde la disputa, plazo máximo para que el admin resuelva, ni criterios de resolución publicados (los términos legales tienen el hueco «[CRITERIOS DE RESOLUCIÓN]»).
- Antes de pagar, la web pide al comprador comprobar que la carrera permite ceder el dorsal. La web no limita el precio al oficial.

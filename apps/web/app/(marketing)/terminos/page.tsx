import { LegalPage } from '@/components/layout/legal-page';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Términos', alternates: { canonical: '/terminos' } };

export default function TerminosPage() {
  return (
    <LegalPage
      title="Términos"
      sections={[
        {
          id: 'servicio',
          title: 'Qué es el servicio',
          body: (
            <p>
              dorsal.market, de [TITULAR], pone en contacto a quien vende un dorsal de carrera con
              quien lo compra, y retiene el pago mientras se hace el cambio de titular.
            </p>
          ),
        },
        {
          id: 'custodia',
          title: 'Custodia y plazos',
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>La reserva para pagar dura 30 minutos.</li>
              <li>
                El vendedor tiene 7 días para enviar la prueba del cambio. Si no la envía, se
                devuelve el dinero al comprador.
              </li>
              <li>
                El comprador tiene 5 días desde la prueba para confirmar o abrir una disputa. Si no
                hace ninguna de las dos cosas, el pago se libera al vendedor.
              </li>
            </ul>
          ),
        },
        {
          id: 'disputas',
          title: 'Disputas',
          body: (
            <p>
              Con una disputa abierta el dinero sigue retenido hasta que el equipo de dorsal.market
              la resuelve a favor del comprador o del vendedor. [CRITERIOS DE RESOLUCIÓN]
            </p>
          ),
        },
        {
          id: 'cesion',
          title: 'Cesión del dorsal',
          body: (
            <p>
              No todas las carreras permiten ceder el dorsal. Antes de publicar o comprar, consulta
              el reglamento de la carrera. [RESPONSABILIDAD SI LA CARRERA NO LO PERMITE]
            </p>
          ),
        },
        { id: 'condiciones', title: 'Precio del servicio', body: <p>[CONDICIONES ECONÓMICAS]</p> },
        { id: 'ley', title: 'Ley y jurisdicción', body: <p>[JURISDICCIÓN]</p> },
      ]}
    />
  );
}

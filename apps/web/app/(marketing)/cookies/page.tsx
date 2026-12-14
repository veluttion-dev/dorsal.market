import { LegalPage } from '@/components/layout/legal-page';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Cookies', alternates: { canonical: '/cookies' } };

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookies"
      sections={[
        {
          id: 'propias',
          title: 'Cookies propias',
          body: <p>Las necesarias para mantener tu sesión iniciada.</p>,
        },
        {
          id: 'terceros',
          title: 'Cookies de terceros',
          body: (
            <p>
              La pantalla de pago carga Stripe, que guarda sus propias cookies para prevenir el
              fraude. El inicio de sesión con Amazon Cognito guarda las suyas en su dominio.
            </p>
          ),
        },
        {
          id: 'navegador',
          title: 'Lo que se guarda en tu navegador',
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li>El tema claro u oscuro.</li>
              <li>La reserva en curso y los datos que escribes al pagar.</li>
              <li>El borrador de un dorsal que estás publicando.</li>
              <li>Que ya has visto la animación de entrada.</li>
            </ul>
          ),
        },
        {
          id: 'analitica',
          title: 'Analítica y publicidad',
          body: <p>No se usa ninguna.</p>,
        },
      ]}
    />
  );
}

import { LegalPage } from '@/components/layout/legal-page';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacidad', alternates: { canonical: '/privacidad' } };

const RECIPIENTS = [
  ['DNI, teléfono, talla, tiempo estimado y contacto de emergencia', 'El vendedor, tras la compra'],
  ['Datos médicos que hayas rellenado', 'El vendedor, tras la compra'],
  ['Datos de la tarjeta', 'Stripe'],
  ['Correo y contraseña', 'Amazon Cognito'],
  ['Fotos que subes', 'Amazon S3'],
  ['Mensajes de contacto y sugerencias', 'Resend (envío de correo)'],
  ['Errores de la aplicación', 'Sentry'],
];

export default function PrivacidadPage() {
  return (
    <LegalPage
      title="Privacidad"
      sections={[
        {
          id: 'responsable',
          title: 'Quién trata tus datos',
          body: <p>[TITULAR], con NIF [NIF] y domicilio en [DOMICILIO]. Contacto: [CORREO].</p>,
        },
        {
          id: 'datos',
          title: 'Qué datos se piden',
          body: (
            <p>
              Nombre, DNI, correo, teléfono, dirección, edad, género, talla, tiempo estimado,
              contacto de emergencia y, si quieres rellenarlos, club, licencia federativa y datos
              médicos.
            </p>
          ),
        },
        {
          id: 'para-que',
          title: 'Para qué',
          body: (
            <p>
              Para crear tu cuenta, cobrar y pagar las compras y que el vendedor pueda poner el
              dorsal a nombre del comprador. [BASE JURÍDICA]
            </p>
          ),
        },
        {
          id: 'destinatarios',
          title: 'Quién los recibe',
          body: (
            <ul className="space-y-2">
              {RECIPIENTS.map(([data, recipient]) => (
                <li
                  key={data}
                  className="flex flex-wrap justify-between gap-x-4 border-b-2 border-dashed border-border pb-2"
                >
                  <span>{data}</span>
                  <span className="font-bold text-text-primary">{recipient}</span>
                </li>
              ))}
            </ul>
          ),
        },
        { id: 'plazo', title: 'Cuánto se guardan', body: <p>[PLAZO DE CONSERVACIÓN]</p> },
        {
          id: 'derechos',
          title: 'Tus derechos',
          body: (
            <p>
              Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad de
              tus datos escribiendo a [CORREO], y reclamar ante la Agencia Española de Protección de
              Datos.
            </p>
          ),
        },
      ]}
    />
  );
}

import { Button } from '@/components/ui/button';
import { ArrowLeftRight } from 'lucide-react';
import Link from 'next/link';

/**
 * Acceso directo, desde la cabecera, al historial de compras y ventas (antes: Perfil → Historial).
 * Solo se pinta con sesión iniciada. Recibe el texto ya traducido para servir a la cabecera de
 * escritorio (servidor) y a la móvil (cliente).
 */
export function TransactionsLink({ label }: { label: string }) {
  return (
    <Button asChild variant="ghost" size="icon" aria-label={label} title={label}>
      <Link href="/perfil/historial">
        <ArrowLeftRight className="h-4 w-4" />
      </Link>
    </Button>
  );
}

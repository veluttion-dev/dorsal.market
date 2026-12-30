'use client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useMe } from '@/features/users/hooks/use-me';
import { buildLocalCognitoLogoutPath } from '@/lib/cognito-logout';
import { cn } from '@/lib/utils';
import { LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export type UserAvatarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  isAdmin?: boolean;
};

/** Enlaces del menú de usuario, compartidos por la cabecera y el menú móvil. */
export function userMenuLinks(isAdmin: boolean | undefined) {
  const links: {
    href:
      | '/perfil'
      | '/perfil/anuncios'
      | '/perfil/historial'
      | '/perfil/disputas'
      | '/perfil/cartera'
      | '/admin';
    labelKey: 'profile' | 'listings' | 'wallet' | 'purchases' | 'disputes' | 'admin';
  }[] = [
    { href: '/perfil', labelKey: 'profile' },
    { href: '/perfil/anuncios', labelKey: 'listings' },
    { href: '/perfil/cartera', labelKey: 'wallet' },
    { href: '/perfil/historial', labelKey: 'purchases' },
    { href: '/perfil/disputas', labelKey: 'disputes' },
  ];
  if (isAdmin) links.push({ href: '/admin', labelKey: 'admin' });
  return links;
}

/** Hasta dos iniciales del nombre (o del email si no hay nombre). */
export function userInitials(user: UserAvatarUser | null | undefined) {
  const source = user?.name?.trim() || user?.email?.split('@')[0]?.trim() || '';
  const words = source.split(/[\s._-]+/).filter(Boolean);
  const initials =
    words.length > 1
      ? `${words[0]?.[0] ?? ''}${words[words.length - 1]?.[0] ?? ''}`
      : source.slice(0, 2);
  return initials.toUpperCase() || '?';
}

/**
 * Círculo con la foto del usuario o, si no hay, sus iniciales. Es decorativo: quien lo
 * envuelve (botón o enlace) pone el nombre accesible.
 */
export function UserAvatar({
  user,
  className,
}: {
  user: UserAvatarUser | null | undefined;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-coral/15 text-xs font-semibold text-accent ring-1 ring-border',
        className,
      )}
    >
      {user?.image ? (
        <img src={user.image} alt="" className="h-full w-full object-cover" />
      ) : (
        userInitials(user)
      )}
    </span>
  );
}

/**
 * Menú de usuario de la cabecera de escritorio. «Salir» es un elemento del menú (navegable
 * con teclado) con la misma salida que `SignOutButton`.
 */
export function UserMenu({ user }: { user: UserAvatarUser }) {
  const t = useTranslations('nav');
  const label = user.name ?? user.email ?? t('profile');
  const picture = useMe().data?.avatar_url;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('user_menu', { name: label })}
        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2"
      >
        <UserAvatar user={picture ? { ...user, image: picture } : user} className="h-9 w-9" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <p className="truncate px-2 py-1.5 text-sm font-medium">{label}</p>
        <DropdownMenuSeparator />
        {userMenuLinks(user.isAdmin).map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{t(link.labelKey)}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            void signOut({ callbackUrl: buildLocalCognitoLogoutPath('/') });
          }}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t('sign_out')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

'use client';
import { openFeedback } from '@/components/feedback/open-feedback';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useMe } from '@/features/users/hooks/use-me';
import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';
import { Wordmark } from './brand-mark';
import { LanguageSelect } from './language-select.client';
import { SignOutButton } from './sign-out-button.client';
import { UserAvatar, type UserAvatarUser, userMenuLinks } from './user-avatar';

export function NavMobile({
  session,
}: {
  session: { user?: UserAvatarUser } | null | undefined;
}) {
  const t = useTranslations('nav');
  const picture = useMe().data?.avatar_url;
  const [open, setOpen] = useState(false);

  const LINKS = [
    { href: '/dorsales', label: t('dorsals') },
    { href: '/calendario', label: t('calendar') },
    { href: '/vender', label: t('sell') },
    { href: '/como-funciona', label: t('how_it_works') },
    { href: '/guias/comprar', label: t('how_to_buy') },
    { href: '/guias/vender', label: t('how_to_publish') },
    { href: '/contacto', label: t('contact') },
  ] as const;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 [&_svg]:size-7"
          aria-label={t('open_menu')}
        >
          <Menu className="size-7" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-72 flex-col gap-0">
        <SheetTitle className="text-base">
          <Wordmark />
        </SheetTitle>
        <SheetDescription className="sr-only">{t('main_nav')}</SheetDescription>

        <nav className="mt-8 flex flex-col">
          {LINKS.map((link) => (
            <SheetClose asChild key={link.href}>
              <Link
                href={link.href}
                className="-mx-2 rounded-md px-2 py-3 text-lg font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
              >
                {link.label}
              </Link>
            </SheetClose>
          ))}
          <SheetClose asChild>
            <button
              type="button"
              onClick={openFeedback}
              className="-mx-2 rounded-md px-2 py-3 text-left text-lg font-medium text-text-secondary transition-colors hover:bg-bg-elevated hover:text-text-primary"
            >
              {t('feedback')}
            </button>
          </SheetClose>
        </nav>

        <div className="mt-auto flex flex-col gap-2 border-t border-border pt-6">
          <LanguageSelect className="mb-2" />
          {session?.user ? (
            <>
              <SheetClose asChild>
                <Link href="/perfil/notificaciones">
                  <Button variant="ghost" className="w-full justify-start">
                    {t('notifications')}
                  </Button>
                </Link>
              </SheetClose>
              <SheetClose asChild>
                <Link
                  href="/perfil"
                  className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2 font-medium transition-colors hover:bg-bg-elevated"
                >
                  <UserAvatar user={picture ? { ...session.user, image: picture } : session.user} />
                  <span className="truncate">{session.user.name ?? t('profile')}</span>
                </Link>
              </SheetClose>
              {userMenuLinks(session.user.isAdmin)
                .filter((link) => link.href !== '/perfil')
                .map((link) => (
                  <SheetClose asChild key={link.href}>
                    <Link href={link.href}>
                      <Button variant="ghost" className="w-full justify-start">
                        {t(link.labelKey)}
                      </Button>
                    </Link>
                  </SheetClose>
                ))}
              <SignOutButton />
            </>
          ) : (
            <>
              <SheetClose asChild>
                <Link href="/login">
                  <Button className="w-full">{t('enter')}</Button>
                </Link>
              </SheetClose>
              <SheetClose asChild>
                <Link
                  href="/registro"
                  className="py-1 text-center text-sm text-text-secondary transition-colors hover:text-text-primary"
                >
                  {t('create_account')}
                </Link>
              </SheetClose>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

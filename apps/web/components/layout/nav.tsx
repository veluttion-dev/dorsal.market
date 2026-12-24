import { Button } from '@/components/ui/button';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { NotificationBell } from '../notifications/notification-bell.client';
import { Wordmark } from './brand-mark';
import { LanguageSelect } from './language-select.client';
import { NavMobile } from './nav-mobile.client';
import { TransactionsLink } from './transactions-link';
import { type UserAvatarUser, UserMenu } from './user-avatar';

export async function Brand() {
  const t = await getTranslations('nav');
  return (
    <Link href="/" className="inline-flex min-h-11 items-center" aria-label={t('home_label')}>
      <Wordmark />
    </Link>
  );
}

const NAV_LINK =
  'relative text-sm font-bold text-text-secondary transition-colors hover:text-text-primary after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-0 after:bg-coral after:transition-all after:content-[""] hover:after:w-full';

export async function Nav({
  session,
}: {
  session?: { user?: UserAvatarUser } | null;
}) {
  const t = await getTranslations('nav');

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-bg-primary">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Brand />

        <div className="hidden items-center gap-7 md:flex">
          <Link href="/dorsales" className={NAV_LINK}>
            {t('dorsals')}
          </Link>
          <Link href="/calendario" className={NAV_LINK}>
            {t('calendar')}
          </Link>
          <Link href="/vender" className={NAV_LINK}>
            {t('sell')}
          </Link>
          <Link href="/#como-funciona" className={NAV_LINK}>
            {t('how_it_works')}
          </Link>
          <LanguageSelect />
          {session?.user ? (
            <div className="flex items-center gap-2">
              <TransactionsLink label={t('transactions')} />
              <NotificationBell />
              <UserMenu user={session.user} />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/registro" className={NAV_LINK}>
                {t('create_account')}
              </Link>
              <Link href="/login">
                <Button size="sm">{t('enter')}</Button>
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          {session?.user ? <TransactionsLink label={t('transactions')} /> : null}
          <NavMobile session={session} />
        </div>
      </div>
    </nav>
  );
}

import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { NotificationBell } from '../notifications/notification-bell.client';
import { Wordmark } from './brand-mark';
import { LanguageSelect } from './language-select.client';
import { SignOutButton } from './sign-out-button.client';

export async function AdminHeader({ userName }: { userName: string | null }) {
  const t = await getTranslations('admin');
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg-primary">
      <div className="container mx-auto flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2">
        <Link href="/admin" className="inline-flex min-h-11 items-center gap-3">
          <Wordmark />
          <span className="text-sm font-bold uppercase text-accent">{t('panel')}</span>
        </Link>
        <div className="flex items-center gap-3">
          {userName ? <span className="text-sm text-text-secondary">{userName}</span> : null}
          <LanguageSelect />
          <NotificationBell />
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}

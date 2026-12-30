import { pageTitle } from '@/lib/page-title';
import type { ReactNode } from 'react';

export const generateMetadata = pageTitle('notifications');

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}

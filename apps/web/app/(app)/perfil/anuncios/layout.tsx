import { pageTitle } from '@/lib/page-title';
import type { ReactNode } from 'react';

export const generateMetadata = pageTitle('listings');

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}

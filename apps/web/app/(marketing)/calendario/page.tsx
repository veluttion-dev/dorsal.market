import { defaultCalendarYear } from '@/features/calendar/server/get-races';
import { redirect } from 'next/navigation';

export default function CalendarioPage() {
  redirect(`/calendario/${defaultCalendarYear()}`);
}

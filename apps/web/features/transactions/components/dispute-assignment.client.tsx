'use client';
import { Button } from '@/components/ui/button';
import { useAdmins, useAssignDispute } from '@/features/transactions/hooks/use-admin-disputes';
import { useTransactionError } from '@/features/transactions/hooks/use-transaction-error';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { toast } from 'sonner';

type Props = {
  disputeId: string;
  assigneeId: string | null;
  assigneeName: string | null;
  viewerId: string;
};

/** Quién lleva la disputa y cómo quedársela o pasársela a otro administrador. */
export function DisputeAssignment({ disputeId, assigneeId, assigneeName, viewerId }: Props) {
  const t = useTranslations('admin');
  const transactionError = useTransactionError();
  const assign = useAssignDispute();
  const admins = useAdmins();
  const selectId = useId();
  const mine = assigneeId === viewerId;
  const colleagues = (admins.data ?? []).filter((admin) => admin.id !== viewerId);

  function assignTo(adminId: string) {
    assign.mutate(
      { disputeId, admin_id: adminId, expected_admin_id: assigneeId },
      { onError: (error) => toast.error(transactionError(error)) },
    );
  }

  function holder() {
    if (!assigneeId) return t('unassigned');
    if (mine) return t('assigned_to_you');
    return t('assigned_to', { name: assigneeName ?? t('another_admin') });
  }

  return (
    <section
      aria-label={t('assignment_title')}
      className="flex flex-col gap-3 rounded-lg border border-border bg-bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-semibold">{holder()}</p>
      {mine ? (
        colleagues.length > 0 ? (
          <div className="flex items-center gap-2 text-sm">
            <label htmlFor={selectId}>{t('reassign_to')}</label>
            <select
              id={selectId}
              className="h-10 rounded-md border border-border bg-bg-elevated px-3"
              disabled={assign.isPending}
              value=""
              onChange={(event) => assignTo(event.currentTarget.value)}
            >
              <option value="" disabled>
                {t('choose_admin')}
              </option>
              {colleagues.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.name}
                </option>
              ))}
            </select>
          </div>
        ) : null
      ) : (
        <Button
          type="button"
          variant={assigneeId ? 'outline' : 'default'}
          disabled={assign.isPending}
          onClick={() => assignTo(viewerId)}
        >
          {assigneeId ? t('take_over') : t('assign_to_me')}
        </Button>
      )}
    </section>
  );
}

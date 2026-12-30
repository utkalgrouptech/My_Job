import { BalanceCard } from '@/components/dash';
import { InfoCard } from '@/components/profile';
import { Screen, T } from '@/components/ui';
import { COST, rupees, useResource, type Task } from '@/lib/platform';
import { useStore } from '@/lib/store';

export default function Wallet() {
  const { user } = useStore();
  const { data, reload } = useResource<{ tasks: Task[] }>('/tasks');
  if (!user) return null;
  const interviewer = user.role === 'interviewer';
  const done = (data?.tasks ?? []).filter((t) => t.status === 'done');
  const sum = (list: Task[]) => list.reduce((s, t) => s + t.earning, 0);
  const kind = user.role === 'hr' ? 'company' : user.role;

  return (
    <Screen onRefresh={reload}>
      <BalanceCard
        kind={kind}
        title={`${user.points} points`}
        text="Your balance"
        stats={
          interviewer
            ? [
                { label: 'Awaiting payout', value: rupees(sum(done.filter((t) => !t.paid))) },
                { label: 'Paid', value: rupees(sum(done.filter((t) => t.paid))) },
              ]
            : undefined
        }
      />
      <InfoCard title="How points work" icon="star" color="#D97706">
        <T size={14}>• 100 free points when your account is approved.</T>
        <T size={14}>• {COST} points to unlock a profile’s contact details (once per profile).</T>
        {interviewer ? null : <T size={14}>• {COST} points to post a request for an expert.</T>}
        <T size={14}>• To top up, contact the admin.</T>
      </InfoCard>
      <InfoCard title="Payments" icon="shield-checkmark" color="#16A34A">
        <T size={14}>• Money is released only when the client taps Done.</T>
        <T size={14}>• Interviewers receive 75%; 25% is the platform fee.</T>
        <T size={14}>• Work approved before the 25th is paid on the 7th of the next month.</T>
      </InfoCard>
    </Screen>
  );
}

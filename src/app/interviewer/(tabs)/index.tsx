import { router } from 'expo-router';

import { ApprovalBanner, HeroButton, HomeTop, QuickActions, StatsCard } from '@/components/dash';
import { TaskCard } from '@/components/tasks';
import { Empty, Screen, SectionHeader } from '@/components/ui';
import { rupees, useResource, type Task } from '@/lib/platform';
import { ROLE_META } from '@/lib/roles';
import { useStore } from '@/lib/store';

export default function InterviewerHome() {
  const { user } = useStore();
  const mine = useResource<{ tasks: Task[] }>('/tasks');
  const open = useResource<{ tasks: Task[] }>('/tasks?scope=open');
  if (!user) return null;

  const tasks = mine.data?.tasks ?? [];
  const upcoming = tasks.filter((t) => t.status === 'assigned' && t.interviewerId === user.id);
  const done = tasks.filter((t) => t.status === 'done' && t.interviewerId === user.id);
  const earned = done.reduce((s, t) => s + t.earning, 0);

  const requests = open.data?.tasks ?? [];
  const openWork = () => router.navigate('/interviewer/work');
  const findWork = () => router.navigate('/interviewer/find');

  return (
    <Screen
      onRefresh={() => Promise.all([mine.reload(), open.reload()])}
      top={{
        color: ROLE_META.interviewer.gradient[0],
        node: (
          <HomeTop
            kind="interviewer"
            subtitle="Freelance interviewer"
            eyebrow={`Hello, ${user.name.split(' ')[0]} • Total earned`}
            title={rupees(earned)}
          >
            <HeroButton kind="interviewer" icon="search" label="Find Work" onPress={findWork} />
          </HomeTop>
        ),
      }}>
      <StatsCard
        kind="interviewer"
        stats={[
          { label: 'Upcoming', icon: 'calendar', value: upcoming.length, onPress: openWork },
          { label: 'Open requests', icon: 'mail-open', value: requests.length, onPress: findWork },
          { label: 'Completed', icon: 'checkmark-done', value: done.length, onPress: openWork },
        ]}
      />
      <ApprovalBanner />
      <QuickActions
        actions={[
          { icon: 'business', label: 'Employers', color: '#4338CA', onPress: () => router.push('/hub/people') },
          { icon: 'person', label: 'Candidates', color: '#0B63F6', onPress: () => router.push({ pathname: '/hub/people', params: { role: 'seeker' } }) },
          { icon: 'briefcase', label: 'My Work', color: '#B45309', onPress: openWork },
          { icon: 'wallet', label: 'Payouts', color: '#15803D', onPress: () => router.push('/hub/wallet') },
        ]}
      />
      {upcoming.length || !requests.length ? (
        <>
          <SectionHeader title="Upcoming Sessions" action="My Work" onAction={openWork} />
          {upcoming.length ? (
            upcoming.map((t) => <TaskCard key={t.id} task={t} showOwner />)
          ) : (
            <Empty title="Nothing scheduled" loading={mine.loading || open.loading} hint="Bid on open requests to get booked." />
          )}
        </>
      ) : null}
      {requests.length ? (
        <>
          <SectionHeader title="New Requests" action="See All" onAction={findWork} />
          {requests.slice(0, 3).map((t) => (
            <TaskCard key={t.id} task={t} showOwner />
          ))}
        </>
      ) : null}
    </Screen>
  );
}

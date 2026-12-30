import { router } from 'expo-router';

import { ApplicantRow } from '@/components/applicant-row';
import { ApprovalBanner, HeroButton, HomeTop, QuickActions, SessionsPreview, StatsCard } from '@/components/dash';
import { Empty, Screen, SectionHeader } from '@/components/ui';
import { useResource, type Task } from '@/lib/platform';
import { ROLE_META } from '@/lib/roles';
import { useStore } from '@/lib/store';

export default function Dashboard() {
  const { orgId, isOwner, jobs, applications, loading } = useStore();
  const sessions = useResource<{ tasks: Task[] }>('/tasks');
  const mine = jobs.filter((j) => j.companyId === orgId);
  const ids = new Set(mine.map((j) => j.id));
  const apps = applications.filter((a) => ids.has(a.jobId));
  const fresh = apps.filter((a) => a.status === 'pending').length;

  return (
    <Screen
      onRefresh={sessions.reload}
      top={{
        color: ROLE_META.company.gradient[0],
        node: (
          <HomeTop
            kind="company"
            subtitle={isOwner ? 'Company owner' : 'HR member'}
            eyebrow="Welcome back"
            title={fresh ? `${fresh} new applicant${fresh === 1 ? '' : 's'}` : 'Hiring overview'}
            text={fresh ? 'Review and shortlist while they are interested.' : 'Screen faster with expert-rated candidates.'}
          >
            <HeroButton kind="company" icon="add-circle" label="Post a Job" onPress={() => router.push('/company/post')} />
          </HomeTop>
        ),
      }}>
      <StatsCard
        kind="company"
        stats={[
          { label: 'Active jobs', icon: 'briefcase', value: mine.filter((j) => j.status === 'open').length, onPress: () => router.navigate('/company/jobs') },
          { label: 'Applicants', icon: 'people', value: apps.length, onPress: () => router.navigate('/company/applicants') },
          { label: 'Shortlisted', icon: 'checkmark-circle', value: apps.filter((a) => a.status === 'interview').length, onPress: () => router.navigate('/company/applicants') },
        ]}
      />
      <ApprovalBanner />
      <QuickActions
        actions={[
          { icon: 'videocam', label: 'Request Interview', color: '#7C3AED', onPress: () => router.push('/hub/new-task') },
          { icon: 'mic', label: 'Find Experts', color: '#B45309', onPress: () => router.push('/hub/people') },
          { icon: 'search', label: 'Find Candidates', color: '#0B63F6', onPress: () => router.push({ pathname: '/hub/people', params: { role: 'seeker' } }) },
          { icon: 'briefcase', label: 'My Jobs', color: '#4338CA', onPress: () => router.navigate('/company/jobs') },
        ]}
      />
      <SessionsPreview tasks={sessions.data?.tasks} onSeeAll={() => router.navigate('/company/sessions')} />

      <SectionHeader title="Recent Applications" action="See All" onAction={() => router.push('/company/applicants')} />
      {apps.length === 0 ? (
        <Empty title="No applications yet" loading={loading} skeleton="row" hint="Post a job to start receiving candidates." />
      ) : (
        apps.slice(0, 5).map((a) => <ApplicantRow key={a.id} app={a} />)
      )}
    </Screen>
  );
}

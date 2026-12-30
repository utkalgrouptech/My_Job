import { router } from 'expo-router';
import { Share, View } from 'react-native';

import { ApprovalBanner, HeroButton, HomeTop, QuickActions, SessionsPreview, StatsCard } from '@/components/dash';
import { Avatar, Card, Empty, Screen, SectionHeader, T } from '@/components/ui';
import { useResource, type Student, type Task } from '@/lib/platform';
import { ROLE_META } from '@/lib/roles';
import { useStore } from '@/lib/store';

export default function CollegeHome() {
  const { user } = useStore();
  const roster = useResource<{ students: Student[] }>('/college/students');
  const sessions = useResource<{ tasks: Task[] }>('/tasks');
  const students = roster.data?.students ?? [];
  if (!user) return null;
  const openStudents = () => router.navigate('/college/students');

  return (
    <Screen
      onRefresh={() => Promise.all([roster.reload(), sessions.reload()])}
      top={{
        color: ROLE_META.college.gradient[0],
        node: (
          <HomeTop
            kind="college"
            subtitle="College placement cell"
            eyebrow="Your college code"
            title={user.collegeCode ?? ''}
            text="Students enter it when signing up, or in Edit Profile."
          >
            <HeroButton
              kind="college"
              icon="share-social"
              label="Share Code"
              onPress={() => Share.share({ message: `Join ${user.name} on MyJob with college code ${user.collegeCode}.` })}
            />
          </HomeTop>
        ),
      }}>
      <StatsCard
        kind="college"
        stats={[
          { label: 'Students', icon: 'people', value: students.length, onPress: openStudents },
          { label: 'Interviewing', icon: 'chatbubbles', value: students.filter((s) => s.interviews > 0).length, onPress: openStudents },
          { label: 'Placed', icon: 'trophy', value: students.filter((s) => s.offers > 0).length, onPress: openStudents },
        ]}
      />
      <ApprovalBanner />
      <QuickActions
        actions={[
          { icon: 'people', label: 'My Students', color: '#0F766E', onPress: openStudents },
          { icon: 'videocam', label: 'Request Training', color: '#7C3AED', onPress: () => router.push('/hub/new-task') },
          { icon: 'mic', label: 'Find Experts', color: '#B45309', onPress: () => router.push('/hub/people') },
          { icon: 'business', label: 'Find Companies', color: '#4338CA', onPress: () => router.push({ pathname: '/hub/people', params: { role: 'company' } }) },
        ]}
      />
      <SessionsPreview tasks={sessions.data?.tasks} onSeeAll={() => router.navigate('/college/sessions')} />

      <SectionHeader title="Students" action="See All" onAction={openStudents} />
      {students.length === 0 ? (
        <Empty title="No students yet" loading={roster.loading} skeleton="row" hint="Share your college code to invite them." />
      ) : (
        students.slice(0, 3).map((s) => (
          <Card key={s.id} onPress={openStudents}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar name={s.name} photo={s.avatar} size={44} round />
              <View style={{ flex: 1 }}>
                <T size={15} bold numberOfLines={1}>
                  {s.name}
                </T>
                <T size={12} muted numberOfLines={1}>
                  {s.applied} applied • {s.interviews} interview • {s.offers} offer
                </T>
              </View>
            </View>
          </Card>
        ))
      )}
    </Screen>
  );
}

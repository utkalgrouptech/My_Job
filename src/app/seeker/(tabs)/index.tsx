import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { ApprovalBanner, HeroButton, HomeTop, QuickActions, SessionsPreview, StatsCard } from '@/components/dash';
import { JobCard } from '@/components/job-card';
import { ListSkeleton, Screen, SectionHeader, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { IMG } from '@/lib/images';
import { useResource, type Task } from '@/lib/platform';
import { ROLE_META } from '@/lib/roles';
import { useStore } from '@/lib/store';

type Category =
  | { name: string; label: string; img: typeof IMG.catIt }
  | { name: string; label: string; icon: keyof typeof Ionicons.glyphMap; color: string };

const CATEGORIES: Category[] = [
  { name: 'IT & Tech', label: 'IT & Tech', img: IMG.catIt },
  { name: 'Marketing', label: 'Marketing', img: IMG.catMarketing },
  { name: 'Design', label: 'Design', img: IMG.catDesign },
  { name: 'Finance', label: 'Finance', img: IMG.catFinance },
  { name: 'Sales', label: 'Sales', icon: 'trending-up', color: '#16A34A' },
  { name: 'Healthcare', label: 'Healthcare', icon: 'medkit', color: '#E11D48' },
  { name: 'Education', label: 'Education', icon: 'school', color: '#7C3AED' },
  { name: 'Engineering', label: 'Engineering', icon: 'construct', color: '#EA580C' },
  { name: 'HR', label: 'HR', icon: 'people', color: '#0D9488' },
  { name: 'Customer Support', label: 'Support', icon: 'headset', color: '#0B63F6' },
  { name: 'Other', label: 'Other', icon: 'grid', color: '#64748B' },
];

export default function Home() {
  const { user, jobs, applications, loading } = useStore();
  const theme = useTheme();
  const sessions = useResource<{ tasks: Task[] }>('/tasks');
  if (!user) return null;
  const recommended = jobs.filter((j) => j.status === 'open').slice(0, 3);
  const mine = applications.filter((a) => a.seekerId === user.id);
  const openJobs = () => router.push('/seeker/jobs');
  const openHub = (section: string) => router.navigate({ pathname: '/seeker/sessions', params: { section, at: String(Date.now()) } });

  return (
    <Screen
      onRefresh={sessions.reload}
      top={{
        color: ROLE_META.seeker.gradient[0],
        node: (
          <HomeTop
            kind="seeker"
            subtitle="Job seeker"
            eyebrow={`Hello, ${user.name.split(' ')[0]}`}
            title="Find your next job"
          >
            <HeroButton kind="seeker" icon="search" label="Search jobs or skills" onPress={openJobs} />
          </HomeTop>
        ),
      }}>
      <StatsCard
        kind="seeker"
        stats={[
          { label: 'Applied', icon: 'paper-plane', value: mine.length, onPress: () => router.navigate('/seeker/applied') },
          { label: 'Interviews', icon: 'chatbubbles', value: mine.filter((a) => a.status === 'interview').length, onPress: () => router.navigate('/seeker/applied') },
          { label: 'Saved', icon: 'bookmark', value: user.savedJobs.length, onPress: () => router.navigate('/seeker/saved') },
        ]}
      />
      <ApprovalBanner />

      <QuickActions
        actions={[
          { icon: 'videocam', label: 'Mock Interview', color: '#7C3AED', onPress: () => openHub('request') },
          { icon: 'mic', label: 'Find Experts', color: '#B45309', onPress: () => openHub('experts') },
          { icon: 'business', label: 'Companies', color: '#4338CA', onPress: () => openHub('companies') },
          { icon: 'ribbon', label: 'My Sessions', color: '#15803D', onPress: () => openHub('sessions') },
        ]}
      />

      <SessionsPreview tasks={sessions.data?.tasks} onSeeAll={() => openHub('sessions')} />

      <SectionHeader title="Popular Categories" action="See All" onAction={() => router.push('/seeker/jobs')} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -16, flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c.name}
            onPress={() => router.push({ pathname: '/seeker/jobs', params: { category: c.name } })}
            style={{
              width: 88,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              paddingVertical: 14,
              borderRadius: 22,
              backgroundColor: theme.tile,
              borderWidth: 1,
              borderColor: theme.border,
            }}>
            {'img' in c ? (
              <Image source={c.img} contentFit="contain" style={{ width: 36, height: 32 }} />
            ) : (
              <View style={{ width: 36, height: 32, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={c.icon} size={28} color={c.color} />
              </View>
            )}
            <T size={11} bold numberOfLines={1}>
              {c.label}
            </T>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader title="Recommended Jobs" action="See All" onAction={() => router.push('/seeker/jobs')} />
      {loading && recommended.length === 0 ? (
        <ListSkeleton count={3} />
      ) : (
        recommended.map((j) => <JobCard key={j.id} job={j} />)
      )}
    </Screen>
  );
}

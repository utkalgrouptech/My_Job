import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Avatar, Badge, Chip, Chips, Empty, LinkLabel, Screen, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useStore, type AppStatus } from '@/lib/store';

const fmt = (ts: number) =>
  new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function MyApplications() {
  const { applications, jobs, users, user, loading } = useStore();
  const theme = useTheme();
  const [filter, setFilter] = useState<AppStatus | null>(null);
  const mine = applications.filter((a) => a.seekerId === user?.id);
  const shown = mine
    .filter((a) => !filter || a.status === filter)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <Screen refreshable>
      <Chips nowrap>
        <Chip label={`All (${mine.length})`} active={!filter} onPress={() => setFilter(null)} />
        <Chip label="Applied" active={filter === 'pending'} onPress={() => setFilter('pending')} />
        <Chip label="Interview" active={filter === 'interview'} onPress={() => setFilter('interview')} />
        <Chip label="Offer" active={filter === 'approved'} onPress={() => setFilter('approved')} />
      </Chips>
      {shown.length === 0 ? (
        <Empty title="No applications" loading={loading} skeleton="row" hint="Apply to a job and track its progress here." />
      ) : (
        shown.map((a) => {
          const job = jobs.find((j) => j.id === a.jobId);
          const company = users.find((u) => u.id === job?.companyId);
          return (
            <Pressable
              key={a.id}
              onPress={() => router.push({ pathname: '/seeker/application/[id]', params: { id: a.id } })}
              style={{
                flexDirection: 'row',
                gap: 14,
                alignItems: 'center',
                paddingBottom: 16,
                borderBottomWidth: 1,
                borderBottomColor: theme.border,
              }}>
              <Avatar name={company?.name ?? '?'} photo={company?.avatar} size={54} />
              <View style={{ flex: 1, gap: 2 }}>
                <T size={16} bold numberOfLines={1}>
                  {job?.title ?? 'Job removed'}
                </T>
                <T size={13} muted>
                  Applied on {fmt(a.createdAt)}
                </T>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Badge status={a.status} />
                <LinkLabel label="Track" size={11} color="#1D4ED8" />
              </View>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}

import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Avatar, Badge, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { confirmAction } from '@/lib/dialog';
import { timeAgo, useStore, type Application } from '@/lib/store';

export function ApplicantRow({ app }: { app: Application }) {
  const { users, jobs, setApplicationStatus } = useStore();
  const theme = useTheme();
  const seeker = users.find((u) => u.id === app.seekerId);
  const job = jobs.find((j) => j.id === app.jobId);
  const open = app.status === 'pending' || app.status === 'viewed';
  return (
    <Pressable
      onPress={() => router.push(`/company/application/${app.id}`)}
      style={{
        flexDirection: 'row',
        gap: 14,
        alignItems: 'center',
        paddingBottom: 14,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
      }}>
      <Avatar name={seeker?.name ?? '?'} photo={seeker?.avatar} size={58} round />
      <View style={{ flex: 1 }}>
        <T size={16} bold numberOfLines={1}>
          {seeker?.name ?? 'Candidate'}
        </T>
        <T size={14} muted numberOfLines={1}>
          {job?.title ?? 'Job removed'}
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <T size={14} muted>
            {timeAgo(app.createdAt)}
          </T>
        </View>
      </View>
      {open ? (
        <Badge
          status={app.status}
          neutral
          label="Shortlist"
          onPress={() =>
            confirmAction(
              'Shortlist for interview?',
              `${seeker?.name ?? 'The candidate'} will be notified that they are shortlisted${job ? ` for ${job.title}` : ''}.`,
              () => setApplicationStatus(app.id, 'interview'),
              { confirmLabel: 'Shortlist' },
            )
          }
        />
      ) : (
        <Badge status={app.status} />
      )}
    </Pressable>
  );
}

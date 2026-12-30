import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Badge, Button, Card, PRIMARY, Screen, Section, T, confirmAction } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useStore, type AppStatus } from '@/lib/store';

const fmt = (ts: number) =>
  new Date(ts).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const STEP_LABEL: Record<AppStatus, { title: string; done: string; todo: string }> = {
  pending: {
    title: 'Application Submitted',
    done: 'Your application was sent to the company.',
    todo: 'Submit your application.',
  },
  viewed: {
    title: 'Application Viewed',
    done: 'The recruiter has opened your application.',
    todo: 'Waiting for the recruiter to view your application.',
  },
  interview: {
    title: 'Interview',
    done: 'You were shortlisted for an interview.',
    todo: 'You may be invited for an interview.',
  },
  approved: {
    title: 'Offer',
    done: 'Congratulations! The company made you an offer.',
    todo: 'A final decision will follow the interview.',
  },
  rejected: {
    title: 'Not Selected',
    done: 'The company decided not to move forward.',
    todo: '',
  },
};

const SUMMARY: Record<AppStatus, string> = {
  pending: 'Your application is submitted. The company will review it soon.',
  viewed: 'The recruiter has viewed your application.',
  interview: 'You are shortlisted! Expect to hear about the interview.',
  approved: 'You received an offer. Congratulations! 🎉',
  rejected: 'Unfortunately you were not selected this time. Keep applying!',
};

export default function TrackApplication() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { applications, jobs, users, user, withdrawApplication } = useStore();
  const theme = useTheme();

  const app = applications.find((a) => a.id === id && a.seekerId === user?.id);
  const job = jobs.find((j) => j.id === app?.jobId);
  const company = users.find((u) => u.id === job?.companyId);

  if (!app || !job) {
    return (
      <Screen>
        <T bold>This application is no longer available.</T>
        <Button label="Go back" variant="outline" onPress={() => router.back()} />
      </Screen>
    );
  }

  // Build the full path: reached steps (with dates) followed by the steps still ahead.
  const rejected = app.status === 'rejected';
  const path: AppStatus[] = rejected
    ? ['pending', 'viewed', 'rejected']
    : ['pending', 'viewed', 'interview', 'approved'];
  const reached = new Map(app.history.map((h) => [h.status, h.at]));
  const currentIndex = path.indexOf(app.status);

  return (
    <Screen>
      <Card onPress={() => router.push(`/seeker/job/${job.id}`)}>
        <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <Avatar name={company?.name ?? job.title} photo={company?.avatar} size={56} />
          <View style={{ flex: 1, gap: 2 }}>
            <T size={17} bold numberOfLines={2}>
              {job.title}
            </T>
            <T size={14} muted>
              {company?.name ?? 'Company'} • {job.location.split(',')[0]}
            </T>
          </View>
          <Badge status={app.status} />
        </View>
      </Card>

      <View
        style={{
          backgroundColor: theme.backgroundElement,
          borderRadius: 18,
          padding: 16,
          flexDirection: 'row',
          gap: 12,
          alignItems: 'center',
        }}>
        <Ionicons
          name={rejected ? 'close-circle' : app.status === 'approved' ? 'trophy' : 'information-circle'}
          size={28}
          color={rejected ? '#DC2626' : PRIMARY}
        />
        <T size={14} style={{ flex: 1 }}>
          {SUMMARY[app.status]}
        </T>
      </View>

      <Section title="Application Progress">
        <View>
          {path.map((s, i) => {
            const done = reached.has(s);
            const current = i === currentIndex;
            const color = s === 'rejected' ? '#DC2626' : PRIMARY;
            const last = i === path.length - 1;
            return (
              <View key={s} style={{ flexDirection: 'row', gap: 14 }}>
                <View style={{ alignItems: 'center', width: 28 }}>
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: done ? color : theme.card,
                      borderWidth: 2,
                      borderColor: done ? color : theme.backgroundSelected,
                    }}>
                    {done ? (
                      <Ionicons name={s === 'rejected' ? 'close' : 'checkmark'} size={16} color="#fff" />
                    ) : null}
                  </View>
                  {!last ? (
                    <View
                      style={{
                        width: 2,
                        flex: 1,
                        minHeight: 34,
                        backgroundColor: i < currentIndex ? PRIMARY : theme.backgroundSelected,
                      }}
                    />
                  ) : null}
                </View>
                <View style={{ flex: 1, paddingBottom: last ? 0 : 20, gap: 2 }}>
                  <T size={16} bold color={done ? theme.text : theme.textSecondary}>
                    {STEP_LABEL[s].title}
                    {current ? '  •  Current' : ''}
                  </T>
                  <T size={13} muted>
                    {done ? STEP_LABEL[s].done : STEP_LABEL[s].todo}
                  </T>
                  {done ? (
                    <T size={12} color={color} bold>
                      {fmt(reached.get(s)!)}
                    </T>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </Section>

      {app.note ? (
        <Section title="Your Cover Note">
          <Card>
            <T size={14} muted>
              {app.note}
            </T>
          </Card>
        </Section>
      ) : null}

      <Button label="View Job" variant="outline" onPress={() => router.push(`/seeker/job/${job.id}`)} />
      <Button
        label="Withdraw Application"
        variant="danger"
        onPress={() =>
          confirmAction('Withdraw application?', 'The company will no longer see your application.', () => {
            withdrawApplication(app.id);
            router.back();
          })
        }
      />
    </Screen>
  );
}

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Button, Card, Chip, Chips, Empty, Screen, Section, T, confirmAction } from '@/components/ui';
import { timeAgo, useStore, type AppStatus } from '@/lib/store';

export default function CompanyJobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { jobs, applications, users, orgId, isOwner, setJobStatus, deleteJob } = useStore();
  const [filter, setFilter] = useState<AppStatus | null>(null);

  const job = jobs.find((j) => j.id === id && j.companyId === orgId);
  if (!job) {
    return (
      <Screen>
        <T bold>This job no longer exists.</T>
      </Screen>
    );
  }

  const apps = applications
    .filter((a) => a.jobId === job.id)
    .filter((a) => !filter || a.status === filter);

  return (
    <Screen refreshable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <T size={22} bold style={{ flex: 1 }}>
          {job.title}
        </T>
        <Badge status={job.status} />
      </View>
      <T muted>
        {job.type} · {job.location || 'Location not set'}
        {job.salary ? ` · ${job.salary}` : ''}
      </T>
      <T size={13} muted>
        Posted by {users.find((u) => u.id === job.postedBy)?.name ?? 'Unknown'}
        {users.find((u) => u.id === job.postedBy)?.role === 'hr' ? ' (HR)' : ' (Owner)'}
      </T>
      <Button label="Edit vacancy" variant="secondary" onPress={() => router.push(`/company/post?id=${job.id}`)} />
      <Button
        label={job.status === 'open' ? 'Close vacancy' : 'Reopen vacancy'}
        variant="secondary"
        onPress={() =>
          job.status === 'open'
            ? confirmAction(
                'Close vacancy?',
                'Job seekers will no longer see it or be able to apply. You can reopen it later.',
                () => setJobStatus(job.id, 'closed'),
                { confirmLabel: 'Close', tone: 'danger' },
              )
            : confirmAction('Reopen vacancy?', 'Job seekers will be able to see it and apply again.', () =>
                setJobStatus(job.id, 'open'),
              )
        }
      />
      {isOwner ? (
        <Button
          label="Delete vacancy"
          variant="danger"
          onPress={() =>
            confirmAction('Delete vacancy?', 'This also removes all its applications.', () => {
              deleteJob(job.id);
              router.back();
            })
          }
        />
      ) : (
        <T size={12} muted style={{ textAlign: 'center' }}>
          Only the company owner can delete a vacancy.
        </T>
      )}

      <Section title="Applications">
        <Chips>
          <Chip label="All" active={!filter} onPress={() => setFilter(null)} />
          <Chip label="Pending" active={filter === 'pending'} onPress={() => setFilter('pending')} />
          <Chip label="Interview" active={filter === 'interview'} onPress={() => setFilter('interview')} />
          <Chip label="Offer" active={filter === 'approved'} onPress={() => setFilter('approved')} />
          <Chip label="Rejected" active={filter === 'rejected'} onPress={() => setFilter('rejected')} />
        </Chips>
      </Section>
      {apps.length === 0 ? (
        <Empty title="No applications" hint="Candidates who apply will appear here." />
      ) : (
        apps.map((a) => {
          const seeker = users.find((u) => u.id === a.seekerId);
          return (
            <Card key={a.id} onPress={() => router.push(`/company/application/${a.id}`)}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <T size={16} bold style={{ flex: 1 }}>
                  {seeker?.name ?? 'Candidate'}
                </T>
                <Badge status={a.status} />
              </View>
              {seeker?.headline ? <T muted>{seeker.headline}</T> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <T size={12} muted>
                  Applied {timeAgo(a.createdAt)}
                </T>
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

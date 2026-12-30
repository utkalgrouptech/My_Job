import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Badge, Button, Card, Empty, Screen, T } from '@/components/ui';
import { timeAgo, useStore } from '@/lib/store';

export default function CompanyJobs() {
  const { jobs, applications, users, orgId, loading } = useStore();
  const org = users.find((u) => u.id === orgId);
  const mine = jobs.filter((j) => j.companyId === orgId);

  return (
    <Screen refreshable>
      <Button label="+ Post a new job" onPress={() => router.push('/company/post')} />
      {mine.length === 0 ? (
        <Empty title="No vacancies yet" loading={loading} skeleton="job" hint="Post your first job to start receiving applications." />
      ) : (
        mine.map((j) => {
          const apps = applications.filter((a) => a.jobId === j.id);
          const pending = apps.filter((a) => a.status === 'pending').length;
          return (
            <Card key={j.id} onPress={() => router.push(`/company/job/${j.id}`)}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Avatar name={org?.name ?? j.title} photo={org?.avatar} size={48} />
                <View style={{ flex: 1, gap: 2 }}>
                  <T size={16} bold numberOfLines={1}>
                    {j.title}
                  </T>
                  <T size={12} muted>
                    {j.type} • {j.location || 'Location not set'} • {timeAgo(j.createdAt)}
                  </T>
                </View>
                <Badge status={j.status} />
              </View>
              <T size={13} bold>
                {apps.length} applicant{apps.length === 1 ? '' : 's'}
                {pending ? ` • ${pending} awaiting review` : ''}
              </T>
              <T size={12} muted>
                Posted by {users.find((u) => u.id === j.postedBy)?.name ?? 'Unknown'}
                {users.find((u) => u.id === j.postedBy)?.role === 'hr' ? ' (HR)' : ''}
              </T>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

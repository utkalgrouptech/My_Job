import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Avatar, Badge, Card, PRIMARY, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useStore, type Job } from '@/lib/store';

export function JobCard({ job, flat }: { job: Job; flat?: boolean }) {
  const { users, user, applications, toggleSave } = useStore();
  const theme = useTheme();
  const company = users.find((u) => u.id === job.companyId);
  const saved = user?.savedJobs.includes(job.id);
  const applied = applications.find((a) => a.jobId === job.id && a.seekerId === user?.id);
  const place = job.location.split(',')[0] || 'Location not set';

  const body = (
    <>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        <Avatar name={company?.name ?? job.title} photo={company?.avatar} size={62} />
        <View style={{ flex: 1, gap: 3 }}>
          <T size={17} bold numberOfLines={2} style={{ lineHeight: 22 }}>
            {job.title}
          </T>
          <T size={15} muted>
            {company?.name ?? 'Company'}
          </T>
          <T size={14} color="#4E5D8E">
            {place} • {job.mode || job.type}
          </T>
        </View>
        <Pressable hitSlop={10} onPress={() => toggleSave(job.id)}>
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={saved ? PRIMARY : theme.text}
          />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T size={16} bold>
          {job.salary || 'Salary not disclosed'}
        </T>
        {applied ? (
          <Badge status={applied.status} />
        ) : (
          <View
            style={{
              backgroundColor: theme.backgroundElement,
              paddingHorizontal: 18,
              paddingVertical: 8,
              borderRadius: 18,
            }}>
            <Text style={{ color: '#1D4ED8', fontWeight: '700', fontSize: 13 }}>Easy Apply</Text>
          </View>
        )}
      </View>
    </>
  );

  const go = () => router.push(`/seeker/job/${job.id}`);
  if (!flat) return <Card onPress={go}>{body}</Card>;
  return (
    <Pressable
      onPress={go}
      style={{ gap: 6, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: theme.border }}>
      {body}
    </Pressable>
  );
}

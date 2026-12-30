import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { RatingLine } from '@/components/dash';
import { Avatar, Card, T } from '@/components/ui';
import { rupees, type Person } from '@/lib/platform';

/** One directory profile in a list; opens the full profile. */
export function PersonRow({ person: p }: { person: Person }) {
  return (
    <Card onPress={() => router.push({ pathname: '/hub/person/[id]', params: { id: p.id } })}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Avatar name={p.name} photo={p.avatar} size={52} round={p.role !== 'company'} />
        <View style={{ flex: 1, gap: 2 }}>
          <T size={15} bold numberOfLines={1}>
            {p.name}
          </T>
          <T size={12} muted numberOfLines={2}>
            {p.headline || p.industry || p.location || ' '}
          </T>
          {p.role === 'interviewer' || p.role === 'seeker' ? <RatingLine rating={p.rating} ratings={p.ratings} /> : null}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          {p.hourlyRate ? (
            <T size={13} bold>
              {rupees(p.hourlyRate)}/h
            </T>
          ) : null}
          <Ionicons name={p.unlocked ? 'lock-open' : 'lock-closed-outline'} size={16} color={p.unlocked ? '#16A34A' : '#64709A'} />
        </View>
      </View>
    </Card>
  );
}

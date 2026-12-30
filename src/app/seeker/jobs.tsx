import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { JobCard } from '@/components/job-card';
import { Chip, Chips, DropChip, Empty, PRIMARY, Screen, SearchBar, Skeleton, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useStore, type Job } from '@/lib/store';

type Key = 'type' | 'experience' | 'category' | 'location';

const LABELS: Record<Key, string> = {
  type: 'Job Type',
  experience: 'Experience',
  category: 'Category',
  location: 'Location',
};

const cityOf = (j: Job) => j.location.split(',')[0].trim();
const valueOf = (j: Job, k: Key) => (k === 'location' ? cityOf(j) : j[k]);

export default function AllJobs() {
  const params = useLocalSearchParams<{ q?: string; category?: string }>();
  const { jobs, users, loading } = useStore();
  const theme = useTheme();
  const [query, setQuery] = useState(params.q ?? '');
  const [remote, setRemote] = useState(false);
  const [filters, setFilters] = useState<Partial<Record<Key, string>>>(
    params.category ? { category: params.category } : {},
  );
  const [menu, setMenu] = useState<Key | null>(null);
  const [showFilters, setShowFilters] = useState(true);

  const open = useMemo(() => jobs.filter((j) => j.status === 'open'), [jobs]);

  // Filter options are built from the jobs that actually exist.
  const options = useMemo(() => {
    const out = {} as Record<Key, { value: string; count: number }[]>;
    (Object.keys(LABELS) as Key[]).forEach((k) => {
      const counts = new Map<string, number>();
      open.forEach((j) => {
        const v = valueOf(j, k);
        if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
      });
      out[k] = [...counts.entries()]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
    });
    return out;
  }, [open]);

  const remoteCount = open.filter((j) => j.type === 'Remote' || j.mode === 'Remote').length;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return open
      .filter((j) => !remote || j.type === 'Remote' || j.mode === 'Remote')
      .filter((j) => (Object.keys(filters) as Key[]).every((k) => !filters[k] || valueOf(j, k) === filters[k]))
      .filter((j) => {
        if (!q) return true;
        const company = users.find((u) => u.id === j.companyId)?.name ?? '';
        return [j.title, j.location, company, j.skills, j.description].some((s) =>
          s.toLowerCase().includes(q),
        );
      });
  }, [open, users, query, remote, filters]);

  const activeCount = Object.values(filters).filter(Boolean).length + (remote ? 1 : 0);
  const pick = (k: Key, v: string) => {
    setFilters((f) => ({ ...f, [k]: f[k] === v ? undefined : v }));
    setMenu(null);
  };
  const clear = () => {
    setFilters({});
    setRemote(false);
    setMenu(null);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={() => setShowFilters(!showFilters)}
              hitSlop={10}
              style={{ marginRight: 16 }}>
              <Ionicons name="options-outline" size={24} color={showFilters ? PRIMARY : theme.text} />
              {activeCount > 0 ? (
                <View
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -6,
                    minWidth: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: PRIMARY,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <T size={10} bold color="#fff" style={{ lineHeight: 12 }}>
                    {activeCount}
                  </T>
                </View>
              ) : null}
            </Pressable>
          ),
        }}
      />
      <Screen refreshable>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search jobs..." />

        {showFilters ? (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingRight: 8 }}
              style={{ flexGrow: 0 }}>
              {remoteCount > 0 ? (
                <DropChip
                  label={`Remote (${remoteCount})`}
                  chevron={false}
                  active={remote}
                  onPress={() => setRemote(!remote)}
                />
              ) : null}
              {(Object.keys(LABELS) as Key[])
                .filter((k) => options[k].length > 1 || filters[k])
                .map((k) => (
                  <DropChip
                    key={k}
                    label={filters[k] ?? LABELS[k]}
                    active={!!filters[k]}
                    open={menu === k}
                    onPress={() => setMenu(menu === k ? null : k)}
                  />
                ))}
              {activeCount > 0 ? (
                <DropChip label="Clear all" chevron={false} onPress={clear} />
              ) : null}
            </ScrollView>
            {menu ? (
              <Chips>
                {options[menu].map((o) => (
                  <Chip
                    key={o.value}
                    label={`${o.value} (${o.count})`}
                    active={filters[menu] === o.value}
                    onPress={() => pick(menu, o.value)}
                  />
                ))}
              </Chips>
            ) : null}
          </>
        ) : null}

        {loading && list.length === 0 ? (
          <Skeleton width={110} height={13} />
        ) : (
          <T size={13} muted>
            {list.length} job{list.length === 1 ? '' : 's'} found
          </T>
        )}
        {list.length === 0 ? (
          <Empty title="No jobs found" loading={loading} skeleton="job" hint="Try a different search or clear the filters." />
        ) : (
          list.map((j) => <JobCard key={j.id} job={j} flat />)
        )}
      </Screen>
    </>
  );
}

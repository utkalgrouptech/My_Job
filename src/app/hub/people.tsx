import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { PersonRow } from '@/components/person-row';
import { Empty, ErrorText, Screen, SearchBar, Segment } from '@/components/ui';
import { useResource, type Person } from '@/lib/platform';
import { useStore, type Role } from '@/lib/store';

/** Mirrors the backend's rules for who may browse whom. */
const VISIBLE: Record<Role, Role[]> = {
  seeker: ['interviewer', 'company'],
  company: ['interviewer', 'seeker'],
  hr: ['interviewer', 'seeker'],
  college: ['interviewer', 'company'],
  interviewer: ['company', 'college', 'seeker'],
};
const LABEL: Partial<Record<Role, string>> = { interviewer: 'Experts', company: 'Companies', seeker: 'Candidates', college: 'Colleges' };

export default function People() {
  const { user } = useStore();
  const params = useLocalSearchParams<{ role?: Role }>();
  const roles = VISIBLE[user?.role ?? 'seeker'];
  const [role, setRole] = useState<Role>(params.role && roles.includes(params.role) ? params.role : roles[0]);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);
  const { data, loading, error, reload } = useResource<{ people: Person[] }>(`/directory?role=${role}&q=${encodeURIComponent(search)}`);
  const people = data?.people ?? [];

  return (
    <>
      <Stack.Screen options={{ title: `Find ${LABEL[role]}` }} />
      <Screen onRefresh={reload}>
        <Segment options={roles.map((r) => LABEL[r]!)} value={LABEL[role]!} onChange={(v) => setRole(roles.find((r) => LABEL[r] === v)!)} />
        <SearchBar value={q} onChangeText={setQ} placeholder="Search name, skill or city" />
        <ErrorText>{error}</ErrorText>
        {people.length === 0 ? (
          <Empty title="No profiles found" loading={loading} skeleton="row" hint="Try a different search." />
        ) : (
          people.map((p) => <PersonRow key={p.id} person={p} />)
        )}
      </Screen>
    </>
  );
}

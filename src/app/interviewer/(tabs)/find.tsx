import { useState } from 'react';

import { ApprovalBanner } from '@/components/dash';
import { TaskCard } from '@/components/tasks';
import { Empty, ErrorText, Screen, SearchBar } from '@/components/ui';
import { useResource, type Task } from '@/lib/platform';

export default function FindWork() {
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useResource<{ tasks: Task[] }>('/tasks?scope=open');
  const needle = q.trim().toLowerCase();
  const tasks = (data?.tasks ?? []).filter((t) => `${t.title} ${t.details} ${t.owner?.name ?? ''}`.toLowerCase().includes(needle));
  return (
    <Screen onRefresh={reload}>
      <ApprovalBanner />
      <SearchBar value={q} onChangeText={setQ} placeholder="Search requests" />
      <ErrorText>{error}</ErrorText>
      {tasks.length === 0 ? (
        <Empty title="No open requests" loading={loading} hint="New requests appear here once the admin approves them." />
      ) : (
        tasks.map((t) => <TaskCard key={t.id} task={t} showOwner />)
      )}
    </Screen>
  );
}

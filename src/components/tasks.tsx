import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Card, Chip, Chips, Empty, ErrorText, T } from '@/components/ui';
import { fmtWhen, KIND_LABEL, rupees, type Task, type TaskKind, type TaskStatus } from '@/lib/platform';

export const TASK_ICON: Record<TaskKind, keyof typeof Ionicons.glyphMap> = {
  interview: 'videocam',
  mock: 'mic',
  training: 'school',
  resume: 'document-text',
};

const STATUS: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  review: { label: 'Admin review', color: '#92400E', bg: '#FEF3C7' },
  open: { label: 'Open for bids', color: '#1D4ED8', bg: '#DCE8FF' },
  assigned: { label: 'Scheduled', color: '#6D28D9', bg: '#EDE9FE' },
  delivered: { label: 'Feedback ready', color: '#0F766E', bg: '#CCFBF1' },
  done: { label: 'Done', color: '#15803D', bg: '#D5F5E3' },
  rejected: { label: 'Rejected', color: '#B91C1C', bg: '#FDE2E2' },
  cancelled: { label: 'Cancelled', color: '#475569', bg: '#E2E8F0' },
};

export function TaskBadge({ status }: { status: TaskStatus }) {
  const s = STATUS[status];
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: s.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 }}>
      <T size={12} bold color={s.color}>
        {s.label}
      </T>
    </View>
  );
}

export function TaskCard({ task, showOwner }: { task: Task; showOwner?: boolean }) {
  const who = showOwner ? task.owner?.name : task.interviewer?.name;
  return (
    <Card onPress={() => router.push({ pathname: '/hub/task/[id]', params: { id: task.id } })}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: '#EDF1FD', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={TASK_ICON[task.kind]} size={22} color="#1D4ED8" />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T size={15} bold numberOfLines={2}>
            {task.title}
          </T>
          <T size={12} muted numberOfLines={1}>
            {KIND_LABEL[task.kind]}
            {who ? ` • ${who}` : ''}
          </T>
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <TaskBadge status={task.status} />
        <T size={14} bold>
          {rupees(task.price || task.budget)}
        </T>
      </View>
      {task.status === 'assigned' ? (
        <T size={12} muted>
          {fmtWhen(task.scheduledAt)}
        </T>
      ) : task.status === 'open' && task.bidCount ? (
        <T size={12} muted>
          {task.bidCount} bid{task.bidCount === 1 ? '' : 's'}
        </T>
      ) : null}
    </Card>
  );
}

const FILTERS: { label: string; statuses: TaskStatus[] | null }[] = [
  { label: 'All', statuses: null },
  { label: 'Pending', statuses: ['review', 'open'] },
  { label: 'Upcoming', statuses: ['assigned', 'delivered'] },
  { label: 'Completed', statuses: ['done'] },
];

/** A filterable list of tasks, with loading, error and empty states. */
export function TaskList({
  tasks,
  loading,
  error,
  showOwner,
  emptyHint,
}: {
  tasks: Task[] | undefined;
  loading: boolean;
  error: string;
  showOwner?: boolean;
  emptyHint: string;
}) {
  const [filter, setFilter] = useState('All');
  const statuses = FILTERS.find((f) => f.label === filter)!.statuses;
  const list = (tasks ?? []).filter((t) => !statuses || statuses.includes(t.status));
  return (
    <>
      <Chips>
        {FILTERS.map((f) => (
          <Chip key={f.label} label={f.label} active={f.label === filter} onPress={() => setFilter(f.label)} />
        ))}
      </Chips>
      <ErrorText>{error}</ErrorText>
      {list.length === 0 ? (
        <Empty title="Nothing here yet" loading={loading} hint={emptyHint} />
      ) : (
        list.map((t) => <TaskCard key={t.id} task={t} showOwner={showOwner} />)
      )}
    </>
  );
}

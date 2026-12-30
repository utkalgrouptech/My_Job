import { TaskList } from '@/components/tasks';
import { Screen } from '@/components/ui';
import { useResource, type Task } from '@/lib/platform';

export default function MyWork() {
  const { data, loading, error, reload } = useResource<{ tasks: Task[] }>('/tasks');
  return (
    <Screen onRefresh={reload}>
      <TaskList tasks={data?.tasks} loading={loading} error={error} showOwner emptyHint="Requests you bid on show up here." />
    </Screen>
  );
}

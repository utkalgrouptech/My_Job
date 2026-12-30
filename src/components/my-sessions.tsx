import { router } from 'expo-router';

import { TaskList } from '@/components/tasks';
import { Button, Screen } from '@/components/ui';
import { useResource, type Task } from '@/lib/platform';

/** The tasks a client (seeker, company or college) has posted — the tab for all three. */
export function MySessions({ emptyHint }: { emptyHint: string }) {
  const { data, loading, error, reload } = useResource<{ tasks: Task[] }>('/tasks');
  return (
    <Screen onRefresh={reload} footer={<Button label="Request an Expert" flex onPress={() => router.push('/hub/new-task')} />}>
      <TaskList tasks={data?.tasks} loading={loading} error={error} emptyHint={emptyHint} />
    </Screen>
  );
}

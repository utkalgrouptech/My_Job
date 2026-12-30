import { router, useLocalSearchParams } from 'expo-router';

import { ApprovalBanner } from '@/components/dash';
import { useRequestForm } from '@/components/request-form';
import { Button, Screen, T } from '@/components/ui';

export default function NewTask() {
  const { invitedId, name } = useLocalSearchParams<{ invitedId?: string; name?: string }>();
  const { fields, submit, label } = useRequestForm({
    invitedId,
    onPosted: (task) => router.replace({ pathname: '/hub/task/[id]', params: { id: task.id } }),
  });

  return (
    <Screen footer={<Button label={label} flex onPress={submit} />}>
      <ApprovalBanner />
      {name ? <T muted>Only {name} will be able to bid on this request.</T> : null}
      {fields}
    </Screen>
  );
}

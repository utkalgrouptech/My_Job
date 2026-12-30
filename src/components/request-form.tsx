import { useState } from 'react';

import { Chip, Chips, ErrorText, Field, IconField, T, confirmAction } from '@/components/ui';
import { api } from '@/lib/api';
import { COST, KIND_LABEL, type Task, type TaskKind } from '@/lib/platform';
import { useStore } from '@/lib/store';
import { showToast } from '@/lib/toast';

/** The "Request an Expert" form. The screen places its own button and calls `submit`. */
export function useRequestForm({ invitedId, onPosted }: { invitedId?: string; onPosted: (task: Task) => void }) {
  const { user, refresh } = useStore();
  const kinds: TaskKind[] =
    user?.role === 'seeker' ? ['mock', 'resume', 'training'] : user?.role === 'college' ? ['mock', 'training', 'resume'] : ['interview', 'training'];
  const [kind, setKind] = useState<TaskKind>(kinds[0]);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [budget, setBudget] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!title.trim()) return setError('Enter a title.');
    if (!(Number(budget) > 0)) return setError('Enter your budget in ₹.');
    confirmAction(
      'Post this request?',
      `This uses ${COST} points. It goes live after admin review.`,
      async () => {
        const r = await api<{ task: Task }>('/tasks', {
          method: 'POST',
          body: { kind, title, details, budget: Number(budget), invitedId },
        });
        showToast('Request sent for review');
        refresh();
        setTitle('');
        setDetails('');
        setBudget('');
        onPosted(r.task);
      },
      { confirmLabel: 'Post' },
    );
  };

  const fields = (
    <>
      <T bold>What do you need?</T>
      <Chips>
        {kinds.map((k) => (
          <Chip key={k} label={KIND_LABEL[k]} active={kind === k} onPress={() => setKind(k)} />
        ))}
      </Chips>
      <IconField
        label="Title"
        icon="create-outline"
        value={title}
        maxLength={120}
        onChangeText={(v) => {
          setTitle(v);
          setError('');
        }}
        placeholder="e.g. Mock interview for React role"
      />
      <Field label="Details" value={details} onChangeText={setDetails} multiline maxLength={2000} placeholder="Skills to assess, level, preferred language…" />
      <IconField
        label="Your budget (₹)"
        icon="cash-outline"
        value={budget}
        onChangeText={(v) => {
          setBudget(v.replace(/[^0-9]/g, ''));
          setError('');
        }}
        keyboardType="number-pad"
        maxLength={7}
        placeholder="1000"
      />
      <ErrorText>{error}</ErrorText>
    </>
  );

  return { fields, submit, label: `Post Request (${COST} points)` };
}

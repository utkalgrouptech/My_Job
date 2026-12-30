import { useState } from 'react';

import { Button, ErrorText, IconField, T, confirmAction } from '@/components/ui';
import { useStore } from '@/lib/store';
import { showToast } from '@/lib/toast';

/** Lets a job seeker join their college with its code, or leave it. Saves straight away. */
export function CollegeLink() {
  const { user, joinCollege } = useStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  if (user?.collegeId) {
    return (
      <>
        <T bold>College: {user.collegeName}</T>
        <Button
          label="Leave College"
          variant="outline"
          onPress={() =>
            confirmAction(
              'Leave this college?',
              'It will no longer see your applications and results.',
              async () => {
                const r = await joinCollege('');
                if (!r.ok) throw new Error(r.error);
                showToast('College removed');
              },
              { confirmLabel: 'Leave', tone: 'danger' },
            )
          }
        />
      </>
    );
  }

  const join = async () => {
    const r = await joinCollege(code);
    if (!r.ok) return setError(r.error);
    setCode('');
    showToast('College linked');
  };

  return (
    <>
      <IconField
        label="College code"
        icon="school-outline"
        value={code}
        onChangeText={(v) => {
          setCode(v);
          setError('');
        }}
        autoCapitalize="characters"
        maxLength={6}
        placeholder="From your placement cell"
      />
      <ErrorText>{error}</ErrorText>
      {code.trim() ? <Button label="Join College" variant="outline" onPress={join} /> : null}
      <T size={12} muted>
        Joining lets the college see your applications and interview progress.
      </T>
    </>
  );
}

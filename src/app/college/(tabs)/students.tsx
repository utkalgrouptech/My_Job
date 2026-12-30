import { useState } from 'react';
import { Linking, View } from 'react-native';

import { RatingLine } from '@/components/dash';
import { Avatar, Button, Card, Empty, ErrorText, Field, IconField, Screen, SearchBar, T, confirmAction } from '@/components/ui';
import { api } from '@/lib/api';
import { useResource, type Student } from '@/lib/platform';
import { showToast } from '@/lib/toast';

function StudentCard({ s }: { s: Student }) {
  const [open, setOpen] = useState(false);
  return (
    <Card onPress={() => setOpen(!open)}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Avatar name={s.name} photo={s.avatar} size={46} round />
        <View style={{ flex: 1 }}>
          <T bold numberOfLines={1}>
            {s.name}
          </T>
          <T size={12} muted numberOfLines={1}>
            {s.headline || s.email}
          </T>
          <T size={12} muted>
            {s.applied} applied • {s.interviews} interview • {s.offers} offer
          </T>
        </View>
      </View>
      {open ? (
        <View style={{ gap: 10, marginTop: 8 }}>
          <RatingLine rating={s.rating} ratings={s.ratings} />
          {s.skills ? <T size={13}>{s.skills}</T> : null}
          <Button label="Email Student" variant="outline" onPress={() => Linking.openURL(`mailto:${s.email}`)} />
        </View>
      ) : null}
    </Card>
  );
}

export default function Students() {
  const { data, loading, error, reload } = useResource<{ students: Student[] }>('/college/students');
  const [q, setQ] = useState('');
  const [writing, setWriting] = useState(false);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const needle = q.trim().toLowerCase();
  const students = (data?.students ?? []).filter((s) => `${s.name} ${s.skills} ${s.headline}`.toLowerCase().includes(needle));
  const total = data?.students.length ?? 0;

  const send = () =>
    confirmAction(
      'Send this announcement?',
      `It goes to all ${total} linked student(s).`,
      async () => {
        const r = await api<{ sent: number }>('/college/notice', { method: 'POST', body: { title, body: text } });
        showToast(`Sent to ${r.sent} student(s)`);
        setWriting(false);
        setTitle('');
        setText('');
      },
      { confirmLabel: 'Send' },
    );

  return (
    <Screen onRefresh={reload}>
      {writing ? (
        <Card>
          <IconField label="Title" icon="megaphone-outline" value={title} onChangeText={setTitle} maxLength={100} />
          <Field label="Message" value={text} onChangeText={setText} multiline maxLength={1000} />
          <Button label="Send" disabled={!title.trim()} onPress={send} />
          <Button label="Cancel" variant="outline" onPress={() => setWriting(false)} />
        </Card>
      ) : total ? (
        <Button label="Send Announcement" variant="outline" onPress={() => setWriting(true)} />
      ) : null}
      <SearchBar value={q} onChangeText={setQ} placeholder="Search students or skills" />
      <ErrorText>{error}</ErrorText>
      {students.length === 0 ? (
        <Empty title="No students yet" loading={loading} skeleton="row" hint="Share your college code from the Home tab." />
      ) : (
        students.map((s) => <StudentCard key={s.id} s={s} />)
      )}
    </Screen>
  );
}

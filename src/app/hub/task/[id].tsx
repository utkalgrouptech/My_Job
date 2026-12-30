import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Share, View } from 'react-native';

import { ApprovalBanner, RatingLine, Stars } from '@/components/dash';
import { ContactRow, InfoCard } from '@/components/profile';
import { SlotPicker } from '@/components/slot-picker';
import { TaskBadge } from '@/components/tasks';
import { Avatar, Button, Card, Empty, ErrorText, Field, IconField, Screen, T, confirmAction } from '@/components/ui';
import { api } from '@/lib/api';
import { fmtWhen, KIND_LABEL, rupees, useResource, type PersonCard, type Task } from '@/lib/platform';
import { useStore } from '@/lib/store';
import { showToast } from '@/lib/toast';

function Party({ title, person }: { title: string; person: PersonCard }) {
  return (
    <Card>
      <T size={12} bold muted>
        {title.toUpperCase()}
      </T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={person.name} photo={person.avatar} size={44} round />
        <View style={{ flex: 1 }}>
          <T bold>{person.name}</T>
          <T size={12} muted>
            {person.headline || person.location || ''}
          </T>
          {person.role === 'interviewer' ? <RatingLine rating={person.rating} ratings={person.ratings} /> : null}
        </View>
      </View>
      {person.email ? (
        <View style={{ gap: 6, marginTop: 6 }}>
          <ContactRow icon="mail-outline" text={person.email} />
          {person.phone ? <ContactRow icon="call-outline" text={person.phone} /> : null}
        </View>
      ) : null}
    </Card>
  );
}

export default function TaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, orgId, refresh } = useStore();
  const { data, loading, error: loadError, reload, set } = useResource<{ task: Task }>(`/tasks/${id}`);
  const [meetingLink, setMeetingLink] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [slot, setSlot] = useState(0);
  const [stars, setStars] = useState(0);
  const [summary, setSummary] = useState('');
  const [recording, setRecording] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const task = data?.task;

  if (!task || !user) {
    return (
      <Screen>
        <Empty title={loadError || 'Loading'} loading={loading} />
      </Screen>
    );
  }

  const me = user.role === 'hr' ? orgId : user.id;
  const isOwner = task.ownerId === me;
  const isAssigned = task.interviewerId === me;
  const isInterviewer = user.role === 'interviewer';
  const myBid = task.bids.find((b) => b.interviewerId === me);

  const send = async (body: object, message: string) => {
    set(await api<{ task: Task }>(`/tasks/${id}`, { method: 'PATCH', body }));
    showToast(message);
    setError('');
    setStars(0);
    refresh();
  };
  /** For forms: shows the server's message under the form. */
  const submit = async (body: object, message: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await send(body, message);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    }
    setBusy(false);
  };

  const placeBid = () => {
    if (!(Number(amount) > 0)) return setError('Enter your price in ₹.');
    if (!slot) return setError('Pick a day and time.');
    submit({ action: 'bid', amount: Number(amount), note, slot }, 'Bid sent');
  };

  return (
    <Screen onRefresh={reload}>
      <View style={{ gap: 6 }}>
        <TaskBadge status={task.status} />
        <T size={22} bold>
          {task.title}
        </T>
        <T muted>
          {KIND_LABEL[task.kind]} • {task.price ? 'Agreed' : 'Budget'} {rupees(task.price || task.budget)}
        </T>
        {task.details ? <T size={14}>{task.details}</T> : null}
      </View>

      {task.status === 'review' ? <T muted>An admin will check this request before interviewers can see it.</T> : null}

      {task.status === 'assigned' || task.status === 'delivered' || task.status === 'done' ? (
        <InfoCard title="Session" icon="calendar" color="#7C3AED">
          <T bold>{fmtWhen(task.scheduledAt)}</T>
          {task.meetingLink ? (
            <Button label="Join Meeting" variant="outline" onPress={() => Linking.openURL(task.meetingLink)} />
          ) : task.status === 'assigned' ? (
            <T size={13} muted>
              Agree a meeting link by email.
            </T>
          ) : null}
        </InfoCard>
      ) : null}

      {!isOwner && task.owner ? <Party title="Client" person={task.owner} /> : null}
      {task.interviewer && !isAssigned ? <Party title="Interviewer" person={task.interviewer} /> : null}

      {task.feedback.summary ? (
        <InfoCard title="Expert Feedback" icon="ribbon" color="#D97706">
          <Stars value={task.feedback.rating} size={20} />
          <T size={14}>{task.feedback.summary}</T>
          {task.feedback.recordingUrl ? (
            <Button label="Watch Recording" variant="outline" onPress={() => Linking.openURL(task.feedback.recordingUrl)} />
          ) : null}
          {isOwner && task.status === 'done' && user.role === 'seeker' ? (
            <Button
              label="Share My Rating"
              variant="outline"
              onPress={() =>
                Share.share({
                  message: `I was rated ${task.feedback.rating}/5 by a domain expert on MyJob for "${task.title}". ${task.feedback.recordingUrl}`.trim(),
                })
              }
            />
          ) : null}
        </InfoCard>
      ) : null}

      {isOwner && task.status === 'open' ? (
        <>
          <T size={18} bold>
            Bids ({task.bids.length})
          </T>
          {task.bids.length ? (
            <IconField
              label="Meeting link to share (optional)"
              icon="link-outline"
              value={meetingLink}
              onChangeText={setMeetingLink}
              autoCapitalize="none"
              keyboardType="url"
              placeholder="https://meet.google.com/…"
            />
          ) : (
            <T muted>No bids yet. You will be notified when one arrives.</T>
          )}
          <ErrorText>{error}</ErrorText>
          {task.bids.map((b) => (
            <Card key={b.interviewerId}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar name={b.interviewer?.name ?? '?'} photo={b.interviewer?.avatar} size={44} round />
                <View style={{ flex: 1 }}>
                  <T bold>{b.interviewer?.name}</T>
                  <RatingLine rating={b.interviewer?.rating} ratings={b.interviewer?.ratings} />
                </View>
                <T size={16} bold>
                  {rupees(b.amount)}
                </T>
              </View>
              <T size={13} muted>
                {fmtWhen(b.slot)}
              </T>
              {b.note ? <T size={13}>{b.note}</T> : null}
              <Button
                label="Accept Bid"
                onPress={() =>
                  confirmAction(
                    'Accept this bid?',
                    `${b.interviewer?.name} will be booked for ${rupees(b.amount)}.`,
                    () => send({ action: 'accept', interviewerId: b.interviewerId, meetingLink }, 'Interviewer booked'),
                    { confirmLabel: 'Accept' },
                  )
                }
              />
            </Card>
          ))}
        </>
      ) : null}

      {isInterviewer && task.status === 'open' ? (
        <>
          <ApprovalBanner />
          {myBid ? (
            <T muted>
              Your bid: {rupees(myBid.amount)} for {fmtWhen(myBid.slot)}. Send again to change it.
            </T>
          ) : null}
          <IconField
            label="Your price (₹)"
            icon="cash-outline"
            value={amount}
            onChangeText={(v) => setAmount(v.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            maxLength={7}
          />
          {Number(amount) > 0 ? <T size={12} muted>You receive {rupees(Number(amount) * 0.75)} after the 25% platform fee.</T> : null}
          <SlotPicker onChange={setSlot} />
          <Field label="Note to the client" value={note} onChangeText={setNote} multiline maxLength={500} />
          <ErrorText>{error}</ErrorText>
          <Button label={busy ? 'Sending…' : myBid ? 'Update Bid' : 'Send Bid'} disabled={busy} onPress={placeBid} />
        </>
      ) : null}

      {isAssigned && (task.status === 'assigned' || task.status === 'delivered') ? (
        <>
          <T size={18} bold>
            {task.status === 'delivered' ? 'Update your feedback' : 'Submit feedback'}
          </T>
          <T muted>Rate the candidate’s performance honestly.</T>
          <Stars value={stars} onChange={setStars} size={34} />
          <Field label="Feedback" value={summary} onChangeText={setSummary} multiline maxLength={2000} placeholder="Strengths, gaps and what to practise" />
          <IconField
            label="Recording / document link (optional)"
            icon="link-outline"
            value={recording}
            onChangeText={setRecording}
            autoCapitalize="none"
            keyboardType="url"
          />
          <ErrorText>{error}</ErrorText>
          <Button
            label={busy ? 'Sending…' : 'Send Feedback'}
            disabled={busy}
            onPress={() => submit({ action: 'deliver', rating: stars, summary, recordingUrl: recording.trim() }, 'Feedback sent')}
          />
        </>
      ) : null}

      {isOwner && task.status === 'delivered' ? (
        <InfoCard title="Happy with the work?" icon="checkmark-done" color="#16A34A">
          <T size={13} muted>
            Rate the interviewer, then tap Done to release the payment.
          </T>
          <Stars value={stars} onChange={setStars} size={34} />
          <Button
            label="Done — Release Payment"
            variant="success"
            disabled={!stars}
            onPress={() =>
              confirmAction('Release the payment?', 'This cannot be undone.', () => send({ action: 'done', rating: stars }, 'Marked as done'), {
                confirmLabel: 'Release',
              })
            }
          />
        </InfoCard>
      ) : null}

      {task.status === 'done' && isAssigned ? (
        <T muted>
          You earn {rupees(task.earning)}. {task.paid ? 'Paid.' : `Payout on ${new Date(task.payoutAt).toLocaleDateString()}.`}
        </T>
      ) : null}

      {isOwner && (task.status === 'review' || task.status === 'open') ? (
        <Button
          label="Cancel Request"
          variant="outline"
          onPress={() =>
            confirmAction(
              'Cancel this request?',
              task.status === 'review' ? 'Your points will be returned.' : 'Points are not returned once it is live.',
              () => send({ action: 'cancel' }, 'Request cancelled'),
              { confirmLabel: 'Cancel request', tone: 'danger', cancelLabel: 'Keep' },
            )
          }
        />
      ) : null}
    </Screen>
  );
}

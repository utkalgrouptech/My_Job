import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, View } from 'react-native';

import {
  Avatar,
  Badge,
  Button,
  Card,
  ErrorText,
  GradientCard,
  IconField,
  PRIMARY,
  Screen,
  SectionHeader,
  T,
  confirmAction,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/lib/store';

const CAN = ['Post and edit job vacancies', 'Close or reopen vacancies', 'View applicants and candidate details', 'Shortlist, offer or reject candidates'];
const CANNOT = ['Add or remove other team members', 'Edit company details', 'Delete vacancies', 'Delete the company account'];

export default function TeamAccess() {
  const { isOwner, team, jobs, addTeamMember, setMemberActive, removeMember } = useStore();
  const theme = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [created, setCreated] = useState<{ name: string; email: string; password: string } | null>(null);

  if (!isOwner) {
    return (
      <Screen>
        <T bold>Only the company owner can manage team access.</T>
      </Screen>
    );
  }

  const create = async () => {
    const r = await addTeamMember({ name, email, password });
    if (!r.ok) return setError(r.error);
    setCreated({ name: name.trim(), email: email.trim().toLowerCase(), password });
    setName('');
    setEmail('');
    setPassword('');
    setError('');
  };

  return (
    <Screen refreshable>
      <GradientCard style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ionicons name="shield-half" size={26} color="#fff" />
          <T size={18} bold color="#fff">
            You are the account owner
          </T>
        </View>
        <T size={13} color="#DCE8FF">
          Give your HR team their own login. They can post jobs and review candidates, while you keep full
          control and can take access back at any time.
        </T>
      </GradientCard>

      <SectionHeader title="Add HR Member" />
      <Card>
        <View style={{ gap: 14 }}>
          <IconField label="Full name" icon="person-outline" value={name} onChangeText={(v) => { setName(v); setError(''); }} placeholder="e.g. Anita Verma" />
          <IconField label="Login email" icon="mail-outline" value={email} onChangeText={(v) => { setEmail(v); setError(''); }} autoCapitalize="none" keyboardType="email-address" placeholder="hr@yourcompany.com" />
          <IconField label="Password" icon="lock-closed-outline" secure value={password} onChangeText={(v) => { setPassword(v); setError(''); }} placeholder="At least 6 characters" onSubmitEditing={create} />
          <ErrorText>{error}</ErrorText>
          <Button label="Create HR Login" onPress={create} />
        </View>
      </Card>

      {created ? (
        <View
          style={{
            borderRadius: 20,
            padding: 16,
            gap: 6,
            backgroundColor: '#D5F5E3',
          }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="checkmark-circle" size={22} color="#15803D" />
            <T size={15} bold color="#15803D">
              {created.name} can now log in
            </T>
          </View>
          <T size={13} color="#14532D">
            Share these login details with them:
          </T>
          <Text selectable style={{ fontSize: 14, fontWeight: '700', color: '#14532D' }}>
            Email: {created.email}
            {'\n'}Password: {created.password}
          </Text>
          <T size={12} color="#14532D">
            They can change the password after signing in.
          </T>
        </View>
      ) : null}

      <SectionHeader title={`Your Team (${team.length})`} />
      {team.length === 0 ? (
        <T size={14} muted>
          No HR members yet. Add one above.
        </T>
      ) : (
        team.map((m) => {
          const posted = jobs.filter((j) => j.postedBy === m.id).length;
          return (
            <Card key={m.id}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Avatar name={m.name} photo={m.avatar} size={48} round />
                <View style={{ flex: 1 }}>
                  <T size={16} bold numberOfLines={1}>
                    {m.name}
                  </T>
                  <T size={13} muted numberOfLines={1}>
                    {m.email}
                  </T>
                  <T size={12} muted>
                    {posted} job{posted === 1 ? '' : 's'} posted
                  </T>
                </View>
                <Badge status={m.active ? 'open' : 'closed'} label={m.active ? 'Active' : 'Revoked'} />
              </View>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                {m.active ? (
                  <Button
                    label="Revoke Access"
                    variant="secondary"
                    flex
                    onPress={() =>
                      confirmAction(
                        `Revoke ${m.name}'s access?`,
                        'They will be signed out and will not be able to log in until you restore access.',
                        () => setMemberActive(m.id, false),
                      )
                    }
                  />
                ) : (
                  <Button
                    label="Restore Access"
                    flex
                    onPress={() =>
                      confirmAction(
                        `Restore ${m.name}'s access?`,
                        'They will be able to log in and manage jobs again.',
                        () => setMemberActive(m.id, true),
                      )
                    }
                  />
                )}
                <Button
                  label="Remove"
                  variant="danger"
                  flex
                  onPress={() =>
                    confirmAction(
                      `Remove ${m.name}?`,
                      'Their login is deleted permanently. Jobs they posted stay with your company.',
                      () => removeMember(m.id),
                    )
                  }
                />
              </View>
            </Card>
          );
        })
      )}

      <SectionHeader title="What HR members can do" />
      <View style={{ backgroundColor: theme.backgroundElement, borderRadius: 20, padding: 16, gap: 8 }}>
        {CAN.map((c) => (
          <View key={c} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
            <T size={14}>{c}</T>
          </View>
        ))}
        {CANNOT.map((c) => (
          <View key={c} style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Ionicons name="close-circle" size={18} color="#DC2626" />
            <T size={14} muted>
              {c}
            </T>
          </View>
        ))}
        <T size={12} color={PRIMARY} bold>
          Only you, the owner, have all access.
        </T>
      </View>
    </Screen>
  );
}

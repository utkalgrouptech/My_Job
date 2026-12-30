import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { Button, ErrorText, IconField, T } from '@/components/ui';
import { isKind, ROLE_META } from '@/lib/roles';
import { useStore } from '@/lib/store';

function strength(p: string): { label: string; color: string; level: number } {
  let n = 0;
  if (p.length >= 6) n++;
  if (p.length >= 10) n++;
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) n++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) n++;
  if (!p) return { label: '', color: '#DDE5FA', level: 0 };
  if (n <= 1) return { label: 'Weak', color: '#DC2626', level: 1 };
  if (n === 2) return { label: 'Fair', color: '#D97706', level: 2 };
  if (n === 3) return { label: 'Good', color: '#2563EB', level: 3 };
  return { label: 'Strong', color: '#16A34A', level: 4 };
}

export default function Register() {
  const { register } = useStore();
  const params = useLocalSearchParams<{ role?: string }>();
  const kind = isKind(params.role) ? params.role : 'seeker';
  const meta = ROLE_META[kind];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [collegeCode, setCollegeCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const s = strength(password);

  const submit = async () => {
    if (busy) return;
    if (password !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    const r = await register({ role: kind, name, email, password, collegeCode: kind === 'seeker' ? collegeCode : undefined });
    setBusy(false);
    if (!r.ok) setError(r.error);
    else router.replace('/');
  };

  const clear = (set: (v: string) => void) => (v: string) => {
    set(v);
    setError('');
  };

  return (
    <AuthShell kind={kind} title="Create account">
      <IconField
        label={meta.nameLabel}
        icon={kind === 'company' ? 'business-outline' : kind === 'college' ? 'school-outline' : 'person-outline'}
        value={name}
        onChangeText={clear(setName)}
        autoComplete="name"
        placeholder={meta.namePlaceholder}
      />
      <IconField
        label="Email"
        icon="mail-outline"
        value={email}
        onChangeText={clear(setEmail)}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <View style={{ gap: 8 }}>
        <IconField
          label="Password"
          icon="lock-closed-outline"
          secure
          value={password}
          onChangeText={clear(setPassword)}
          placeholder="At least 6 characters"
        />
        {password ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= s.level ? s.color : '#DDE5FA' }} />
            ))}
            <T size={12} bold color={s.color} style={{ minWidth: 50, textAlign: 'right' }}>
              {s.label}
            </T>
          </View>
        ) : null}
      </View>
      <IconField
        label="Confirm password"
        icon="shield-checkmark-outline"
        secure
        value={confirm}
        onChangeText={clear(setConfirm)}
        placeholder="Re-enter your password"
        onSubmitEditing={submit}
      />
      {kind === 'seeker' ? (
        <IconField
          label="College code (optional)"
          icon="school-outline"
          value={collegeCode}
          onChangeText={clear(setCollegeCode)}
          autoCapitalize="characters"
          maxLength={6}
          placeholder="Ask your placement cell"
        />
      ) : null}
      <ErrorText>{error}</ErrorText>
      <Button label={busy ? 'Creating…' : 'Create Account'} disabled={busy} onPress={submit} />

      <T size={12} muted style={{ textAlign: 'center' }}>
        New accounts are reviewed by an admin. By signing up you agree to our Terms of Service and Privacy Policy.
      </T>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        <T muted>Already have an account?</T>
        <Pressable onPress={() => router.dismissTo({ pathname: '/auth/login', params: { role: kind } })} hitSlop={8}>
          <T bold color={meta.color}>
            Log in
          </T>
        </Pressable>
      </View>
    </AuthShell>
  );
}

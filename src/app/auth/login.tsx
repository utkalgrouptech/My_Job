import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AuthShell } from '@/components/auth-shell';
import { Button, Chip, Chips, ErrorText, IconField, T } from '@/components/ui';
import { isKind, ROLE_META } from '@/lib/roles';
import { useStore } from '@/lib/store';

export default function Login() {
  const { login } = useStore();
  const params = useLocalSearchParams<{ role?: string }>();
  const kind = isKind(params.role) ? params.role : 'seeker';
  const meta = ROLE_META[kind];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true);
    const r = await login(email, password, kind);
    setBusy(false);
    if (!r.ok) setError(r.error);
    else router.replace('/');
  };

  const demo = (address: string) => {
    setEmail(address);
    setPassword('demo1234');
    setError('');
  };

  return (
    <AuthShell kind={kind} title="Welcome back">
      <IconField
        label="Email"
        icon="mail-outline"
        value={email}
        onChangeText={(v) => {
          setEmail(v);
          setError('');
        }}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <IconField
        label="Password"
        icon="lock-closed-outline"
        secure
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          setError('');
        }}
        placeholder="Enter your password"
        onSubmitEditing={submit}
      />
      <ErrorText>{error}</ErrorText>
      <Button label={busy ? 'Signing in…' : 'Log In'} disabled={busy} onPress={submit} />

      {__DEV__ ? (
        <Chips>
          <Chip label="Use demo account" onPress={() => demo(meta.demo)} />
          {kind === 'company' ? <Chip label="Demo HR member" onPress={() => demo('anita@google.test')} /> : null}
        </Chips>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
        <T muted>New here?</T>
        <Pressable onPress={() => router.push({ pathname: '/auth/register', params: { role: kind } })} hitSlop={8}>
          <T bold color={meta.color}>
            Create a {meta.label} account
          </T>
        </Pressable>
      </View>
    </AuthShell>
  );
}

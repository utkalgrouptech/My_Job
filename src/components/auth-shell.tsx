import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { T } from '@/components/ui';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { useStatusBarStyle } from '@/hooks/use-status-bar';
import { ROLE_META, type AccountKind } from '@/lib/roles';

/** Login and sign-up layout: a header in the role's colour above the form. */
export function AuthShell({ kind, title, children }: { kind: AccountKind; title: string; children: ReactNode }) {
  useStatusBarStyle('light');
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const meta = ROLE_META[kind];
  return (
    <View style={{ flex: 1, backgroundColor: '#fff', paddingBottom: keyboard }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <LinearGradient
          colors={meta.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: insets.top + 12, paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
          <BackButton fallback="/auth/welcome" color="#fff" style={{ alignSelf: 'flex-start', paddingLeft: 0 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14 }}>
            <View style={{ width: 58, height: 58, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={meta.icon} size={28} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <T size={24} bold color="#fff">
                {title}
              </T>
              <T size={13} color="#fff">
                {meta.label}
              </T>
            </View>
          </View>
        </LinearGradient>
        <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center', padding: 24, gap: 16 }}>{children}</View>
      </ScrollView>
    </View>
  );
}

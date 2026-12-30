import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PRIMARY, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { IMG } from '@/lib/images';
import { KINDS, ROLE_META } from '@/lib/roles';

/** Pick which of the four logins to use. */
export default function Welcome() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  return (
    <LinearGradient colors={['#FFFFFF', '#FFFFFF', '#EEF3FF']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 20,
          alignItems: 'center',
        }}>
        <View style={{ width: '100%', maxWidth: 480, gap: 14 }}>
          <View style={{ alignItems: 'center', gap: 4, marginBottom: 8 }}>
            <Image source={IMG.logo} contentFit="contain" style={{ width: 84, height: 84 }} />
            <T size={36} bold>
              My <T size={36} bold color={PRIMARY}>Job</T>
            </T>
            <T muted style={{ textAlign: 'center' }}>
              Speed up hiring. Choose how you want to continue.
            </T>
          </View>

          {KINDS.map((k) => {
            const m = ROLE_META[k];
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityLabel={`Continue as ${m.label}`}
                onPress={() => router.push({ pathname: '/auth/login', params: { role: k } })}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  padding: 14,
                  borderRadius: 22,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.card,
                  elevation: 2,
                  opacity: pressed ? 0.75 : 1,
                })}>
                <LinearGradient
                  colors={m.gradient}
                  style={{ width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={m.icon} size={26} color="#fff" />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <T size={16} bold>
                    {m.label}
                  </T>
                  <T size={12} muted>
                    {m.tagline}
                  </T>
                </View>
                <Ionicons name="chevron-forward" size={20} color={m.color} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

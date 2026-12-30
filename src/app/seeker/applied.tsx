import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Illustration } from '@/components/illustrations';
import { Button, T } from '@/components/ui';

export default function Applied() {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={['#FFFFFF', '#FFFFFF', '#E3EDFF']} style={{ flex: 1 }}>
      {/* Back goes Home: the apply form behind this screen is already submitted. */}
      <BackButton fallback="/seeker" home style={{ position: 'absolute', top: insets.top + 8, left: 8, zIndex: 1 }} />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 56,
          paddingBottom: insets.bottom + 8,
          paddingHorizontal: 24,
          alignItems: 'center',
          width: '100%',
          maxWidth: 600,
          alignSelf: 'center',
        }}>
        <View style={{ width: 300, height: 200 }}>
          <Illustration name="submitted" />
        </View>
        <T size={28} bold style={{ textAlign: 'center', marginTop: 12 }}>
          Application Submitted!
        </T>
        <T size={16} style={{ textAlign: 'center', marginTop: 6 }}>
          Your application has been{'\n'}successfully submitted.
        </T>
        <View style={{ width: '100%', gap: 12, marginTop: 28 }}>
          <Button label="View My Applications" onPress={() => router.replace('/seeker/applications')} />
          <Button label="Back to Home" variant="outline" onPress={() => router.replace('/seeker')} />
        </View>
        <View style={{ flex: 1, width: '100%', marginTop: 12, minHeight: 120 }}>
          {/* what happens next: tracking the application */}
          <Illustration name="track" />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

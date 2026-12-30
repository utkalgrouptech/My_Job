import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type ScrollViewInstance,
  type NativeSyntheticEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Illustration } from '@/components/illustrations';
import { Button, PRIMARY, T } from '@/components/ui';
import { IMG } from '@/lib/images';
import { useStore } from '@/lib/store';

const SLIDES = [
  {
    key: 'find',
    icon: 'search' as const,
    art: 'find' as const,
    title: 'Find Your Dream Job',
    text: 'Browse openings from top companies and filter by role, location and experience.',
  },
  {
    key: 'apply',
    icon: 'paper-plane' as const,
    art: 'apply' as const,
    title: 'Prove Your Skills',
    text: 'Book expert interviewers and show verified star ratings, not just CV keywords.',
  },
  {
    key: 'track',
    icon: 'stats-chart' as const,
    art: 'track' as const,
    title: 'Hire Faster Together',
    text: 'One place for job seekers, colleges, companies and freelance interviewers.',
  },
];

export default function Onboarding() {
  const { finishOnboarding } = useStore();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroller = useRef<ScrollViewInstance>(null);
  const [page, setPage] = useState(0);
  const [h, setH] = useState(0);
  const last = page === SLIDES.length - 1;

  const done = () => {
    finishOnboarding();
    router.replace('/auth/welcome');
  };

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setPage(Math.round(e.nativeEvent.contentOffset.x / width));

  const next = () => {
    if (last) return done();
    scroller.current?.scrollTo({ x: (page + 1) * width, animated: true });
    setPage(page + 1);
  };

  return (
    <LinearGradient colors={['#FFFFFF', '#FFFFFF', '#EEF3FF']} style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 }}>
          <Image source={IMG.logo} contentFit="contain" style={{ width: 36, height: 36 }} />
          {last ? (
            <View style={{ height: 24 }} />
          ) : (
            <Pressable onPress={done} hitSlop={12}>
              <T size={15} bold color={PRIMARY}>
                Skip
              </T>
            </Pressable>
          )}
        </View>

        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onEnd}
          onLayout={(e) => setH(e.nativeEvent.layout.height)}
          style={{ flex: 1 }}>
          {SLIDES.map((s) => (
            <View key={s.key} style={{ width, height: h, paddingHorizontal: 28, alignItems: 'center' }}>
              <View style={{ flex: 1, minHeight: 0, width: '100%', overflow: 'hidden' }}>
                <Illustration name={s.art} />
              </View>
              <View
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  backgroundColor: PRIMARY,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: -6,
                }}>
                <Ionicons name={s.icon} size={24} color="#fff" />
              </View>
              <T size={28} bold style={{ textAlign: 'center', marginTop: 16 }}>
                {s.title}
              </T>
              <T size={16} muted style={{ textAlign: 'center', marginTop: 10, lineHeight: 24, maxWidth: 360 }}>
                {s.text}
              </T>
            </View>
          ))}
        </ScrollView>

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 20 }}>
          {SLIDES.map((s, i) => (
            <View
              key={s.key}
              style={{
                height: 8,
                width: i === page ? 28 : 8,
                borderRadius: 4,
                backgroundColor: i === page ? PRIMARY : '#C9D6F5',
              }}
            />
          ))}
        </View>

        <View style={{ paddingHorizontal: 24, width: '100%', maxWidth: 600, alignSelf: 'center' }}>
          <Button label={last ? 'Get Started' : 'Next'} onPress={next} />
        </View>
      </View>
    </LinearGradient>
  );
}

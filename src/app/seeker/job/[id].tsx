import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Avatar,
  BRAND_GRADIENT,
  Badge,
  Button,
  ErrorText,
  Field,
  PRIMARY,
  SkillTags,
  T,
} from '@/components/ui';
import { useStatusBarStyle } from '@/hooks/use-status-bar';
import { useTheme } from '@/hooks/use-theme';
import { IMG, imageUrl, isImageUrl } from '@/lib/images';
import { timeAgo, useStore } from '@/lib/store';

function Row({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      <Ionicons name={icon} size={22} color={theme.text} />
      <T size={15}>{text}</T>
    </View>
  );
}

function RoundButton({ icon, onPress }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Ionicons name={icon} size={20} color="#0F1B3D" />
    </Pressable>
  );
}

/** Back, or Home when there is no history (e.g. opened from a notification). */
const goBack = () => (router.canGoBack() ? router.back() : router.navigate('/seeker'));

export default function SeekerJobDetail() {
  useStatusBarStyle('light'); // blue banner / photo at the top
  const { id } = useLocalSearchParams<{ id: string }>();
  const { jobs, users, applications, user, apply, toggleSave } = useStore();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [more, setMore] = useState(false);
  /** True while the application is being sent. */
  const [sending, setSending] = useState(false);

  const job = jobs.find((j) => j.id === id);
  if (!job) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.background }}>
        <T bold>This job is no longer available.</T>
        <Button label="Go back" variant="outline" onPress={goBack} />
      </View>
    );
  }
  const company = users.find((u) => u.id === job.companyId);
  const existing = applications.find((a) => a.jobId === job.id && a.seekerId === user?.id);
  const saved = user?.savedJobs.includes(job.id);
  const isGoogle = company?.name.toLowerCase() === 'google';

  const send = async () => {
    if (sending) return; // no double applications from a second tap
    setSending(true);
    setError('');
    const r = await apply(job.id, note);
    if (!r.ok) {
      setSending(false);
      setError(r.error);
    } else router.replace('/seeker/applied');
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: insets.top + 12,
          left: 16,
          right: 16,
          zIndex: 10,
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}>
        <RoundButton icon="arrow-back" onPress={goBack} />
        <RoundButton
          icon="share-outline"
          onPress={() => Share.share({ message: `${job.title} at ${company?.name ?? ''} on MyJob` })}
        />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ height: 230 + insets.top * 0.4 }}>
          {company?.cover && isImageUrl(company.cover) ? (
            // The company's own cover photo (uploaded in Edit Profile).
            <Image source={{ uri: imageUrl(company.cover, { width: 1200, height: 600 }) }} contentFit="cover" style={{ flex: 1 }} />
          ) : isGoogle ? (
            <Image source={IMG.building} contentFit="cover" style={{ flex: 1 }} />
          ) : (
            <LinearGradient colors={BRAND_GRADIENT} style={{ flex: 1 }} />
          )}
        </View>

        <View
          style={{
            marginTop: -28,
            backgroundColor: theme.background,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingHorizontal: 20,
            gap: 16,
          }}>
          <View style={{ marginTop: -40, width: 76 }}>
            <View
              style={{
                borderRadius: 38,
                backgroundColor: '#fff',
                padding: 4,
                shadowColor: '#000',
                shadowOpacity: 0.12,
                shadowRadius: 8,
                elevation: 3,
              }}>
              <Avatar name={company?.name ?? job.title} photo={company?.avatar} size={68} round />
            </View>
          </View>

          <View style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <T size={24} bold style={{ flexShrink: 1 }}>
                {job.title}
              </T>
              <Ionicons name="checkmark-circle" size={20} color={PRIMARY} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Avatar name={company?.name ?? job.title} photo={company?.avatar} size={20} round />
              <T size={15}>{company?.name ?? 'Company'}</T>
            </View>
          </View>

          <View style={{ gap: 12 }}>
            <Row icon="location-outline" text={job.location || 'Location not set'} />
            <Row icon="briefcase-outline" text={`${job.type}${job.mode ? ' • ' + job.mode : ''}`} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  borderWidth: 2,
                  borderColor: theme.text,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <Text style={{ color: theme.text, fontWeight: '800', fontSize: 12 }}>₹</Text>
              </View>
              <T size={15}>{job.salary ? job.salary.replace('/yr', ' per year') : 'Salary not disclosed'}</T>
            </View>
          </View>

          <View style={{ height: 1, backgroundColor: theme.border }} />

          <View style={{ gap: 8 }}>
            <T size={20} bold>
              About the Job
            </T>
            <T size={15} color="#2C3A6B" numberOfLines={more ? undefined : 3}>
              {job.description || 'No description provided.'}
              {more && job.requirements ? `\n\nRequirements\n${job.requirements}` : ''}
            </T>
            <Pressable onPress={() => setMore(!more)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <T size={14} bold color={PRIMARY}>
                {more ? 'Read Less' : 'Read More'}
              </T>
              <Ionicons name={more ? 'chevron-up' : 'chevron-down'} size={14} color={PRIMARY} />
            </Pressable>
          </View>

          {job.skills ? (
            <View style={{ gap: 8 }}>
              <T size={19} bold>
                Key Skills
              </T>
              <SkillTags skills={job.skills} />
            </View>
          ) : null}

          {!existing && job.status === 'open' ? (
            <View style={{ gap: 8 }}>
              <Field
                label="Cover note (optional)"
                value={note}
                onChangeText={setNote}
                multiline
                placeholder="Tell the employer why you're a great fit"
              />
              <ErrorText>{error}</ErrorText>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 12 + insets.bottom,
          backgroundColor: theme.card,
          borderTopWidth: 1,
          borderColor: theme.border,
        }}>
        {existing ? (
          <View style={{ flex: 1, flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', minHeight: 52 }}>
            <T bold>You applied {timeAgo(existing.createdAt)}</T>
            <Badge status={existing.status} />
          </View>
        ) : job.status === 'closed' ? (
          <View style={{ flex: 1, minHeight: 52, justifyContent: 'center' }}>
            <Text style={{ textAlign: 'center', color: theme.textSecondary, fontWeight: '700' }}>
              This job is closed.
            </Text>
          </View>
        ) : (
          <>
            {sending ? (
              <View
                style={{
                  flex: 1,
                  minHeight: 54,
                  borderRadius: 27,
                  flexDirection: 'row',
                  gap: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: PRIMARY,
                  opacity: 0.85,
                }}
                accessibilityRole="progressbar"
                accessibilityLabel="Sending application">
                <ActivityIndicator color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Sending application…</Text>
              </View>
            ) : (
              <Button label="Apply Now" flex onPress={submit} />
            )}
            <Pressable
              onPress={() => toggleSave(job.id)}
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                borderWidth: 1.5,
                borderColor: PRIMARY,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={22} color={PRIMARY} />
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

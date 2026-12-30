import { router } from 'expo-router';
import { useState } from 'react';

import { PhotoEditor } from '@/components/photo-editor';
import { Button, Chip, Chips, ErrorText, Field, IconField, Screen, T } from '@/components/ui';
import { KIND_LABEL, TASK_KINDS } from '@/lib/platform';
import { useStore } from '@/lib/store';
import { showToast } from '@/lib/toast';

/** Profile editor for colleges and freelance interviewers. */
export default function EditProfile() {
  const { user, updateProfile } = useStore();
  const interviewer = user?.role === 'interviewer';
  const [f, setF] = useState({
    name: user?.name ?? '',
    headline: user?.headline ?? '',
    location: user?.location ?? '',
    phone: user?.phone ?? '',
    website: user?.website ?? '',
    skills: user?.skills ?? '',
    about: user?.about ?? '',
    hourlyRate: user?.hourlyRate ? String(user.hourlyRate) : '',
  });
  const [services, setServices] = useState<string[]>(user?.services ?? []);
  const [error, setError] = useState('');
  const set = (k: keyof typeof f) => (v: string) => {
    setError('');
    setF((p) => ({ ...p, [k]: v }));
  };

  const save = () => {
    if (!f.name.trim()) return setError('Name cannot be empty.');
    const { hourlyRate, website, headline, skills, ...common } = { ...f, name: f.name.trim() };
    updateProfile(
      interviewer ? { ...common, headline, skills, services, hourlyRate: Math.min(1000000, Number(hourlyRate) || 0) } : { ...common, website },
    );
    router.back();
    showToast('Profile updated');
  };

  return (
    <Screen footer={<Button label="Save Changes" flex onPress={save} />}>
      <PhotoEditor logo={!interviewer} />
      <IconField label={interviewer ? 'Full name' : 'College name'} icon="person-outline" value={f.name} onChangeText={set('name')} />
      {interviewer ? (
        <>
          <IconField label="Headline" icon="ribbon-outline" value={f.headline} onChangeText={set('headline')} placeholder="e.g. Senior engineer, 9 years" />
          <IconField label="Expertise (comma separated)" icon="bulb-outline" value={f.skills} onChangeText={set('skills')} placeholder="React, System Design" />
          <IconField
            label="Hourly rate (₹)"
            icon="cash-outline"
            value={f.hourlyRate}
            onChangeText={(v) => set('hourlyRate')(v.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            maxLength={7}
          />
          <T bold>Services you offer</T>
          <Chips>
            {TASK_KINDS.map((k) => (
              <Chip
                key={k}
                label={KIND_LABEL[k]}
                active={services.includes(k)}
                onPress={() => setServices((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]))}
              />
            ))}
          </Chips>
        </>
      ) : (
        <IconField label="Website" icon="globe-outline" value={f.website} onChangeText={set('website')} autoCapitalize="none" placeholder="https://" />
      )}
      <IconField label="Location" icon="location-outline" value={f.location} onChangeText={set('location')} />
      <IconField label="Phone" icon="call-outline" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
      <Field label="About" value={f.about} onChangeText={set('about')} multiline />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}

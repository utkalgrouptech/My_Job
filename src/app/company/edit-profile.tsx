import { router } from 'expo-router';
import { useState } from 'react';

import { PhotoEditor } from '@/components/photo-editor';
import { Button, ErrorText, Field, IconField, Screen } from '@/components/ui';
import { showToast } from '@/lib/toast';
import { useStore } from '@/lib/store';

export default function EditCompany() {
  const { user, isOwner, updateProfile } = useStore();
  const [f, setF] = useState({
    name: user?.name ?? '',
    industry: user?.industry ?? '',
    size: user?.size ?? '',
    location: user?.location ?? '',
    website: user?.website ?? '',
    phone: user?.phone ?? '',
    about: user?.about ?? '',
    headline: user?.headline ?? '',
  });
  const [error, setError] = useState('');
  const set = (k: keyof typeof f) => (v: string) => {
    setError('');
    setF((p) => ({ ...p, [k]: v }));
  };

  const save = () => {
    if (!f.name.trim()) return setError('Name cannot be empty.');
    // HR members can only change their own personal details, never company details.
    updateProfile(
      isOwner
        ? { ...f, name: f.name.trim() }
        : { name: f.name.trim(), phone: f.phone, location: f.location, headline: f.headline },
    );
    router.back();
    showToast('Company profile updated');
  };

  if (!isOwner) {
    return (
      <Screen footer={<Button label="Save Changes" flex onPress={save} />}>
        <PhotoEditor />
        <IconField label="Full name" icon="person-outline" value={f.name} onChangeText={set('name')} />
        <IconField label="Job title" icon="ribbon-outline" value={f.headline} onChangeText={set('headline')} placeholder="e.g. HR Manager" />
        <IconField label="Phone" icon="call-outline" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <IconField label="Location" icon="location-outline" value={f.location} onChangeText={set('location')} />
        <ErrorText>{error}</ErrorText>
      </Screen>
    );
  }

  return (
    <Screen footer={<Button label="Save Changes" flex onPress={save} />}>
      <PhotoEditor logo />
      <IconField label="Company name" icon="business-outline" value={f.name} onChangeText={set('name')} />
      <IconField label="Industry" icon="layers-outline" value={f.industry} onChangeText={set('industry')} placeholder="e.g. Software" />
      <IconField label="Company size" icon="people-outline" value={f.size} onChangeText={set('size')} placeholder="e.g. 51-200" />
      <IconField label="Location" icon="location-outline" value={f.location} onChangeText={set('location')} />
      <IconField label="Website" icon="globe-outline" value={f.website} onChangeText={set('website')} autoCapitalize="none" placeholder="https://" />
      <IconField label="Contact phone" icon="call-outline" value={f.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
      <Field label="About the company" value={f.about} onChangeText={set('about')} multiline />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}

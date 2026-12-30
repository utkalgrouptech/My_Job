import { router, useLocalSearchParams } from 'expo-router';
import { Linking, View } from 'react-native';

import { RatingLine } from '@/components/dash';
import { EducationTimeline, ExperienceTimeline, ProjectTimeline } from '@/components/experience';
import { ContactRow, InfoCard } from '@/components/profile';
import { Avatar, Button, Empty, Screen, SkillTags, T, confirmAction } from '@/components/ui';
import { api } from '@/lib/api';
import { educationsOf, experiencesOf } from '@/lib/experience';
import { COST, KIND_LABEL, rupees, useResource, type Person, type TaskKind } from '@/lib/platform';
import { useStore, type User } from '@/lib/store';
import { showToast } from '@/lib/toast';

export default function PersonProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, refresh } = useStore();
  const { data, loading, error, set } = useResource<{ person: Person }>(`/directory/${id}`);
  const p = data?.person;

  if (!p) {
    return (
      <Screen>
        <Empty title={error || 'Loading profile'} loading={loading} skeleton="row" />
      </Screen>
    );
  }

  const unlock = () =>
    confirmAction(
      'Unlock contact details?',
      `This uses ${COST} points. You can view this profile's contacts any time afterwards.`,
      async () => {
        set(await api<{ person: Person }>(`/directory/${id}`, { method: 'POST' }));
        showToast('Contact unlocked');
        refresh();
      },
      { confirmLabel: 'Unlock' },
    );
  const canRequest = p.role === 'interviewer' && user?.role !== 'interviewer';
  const experiences = experiencesOf(p as User);
  const educations = educationsOf(p as User);

  return (
    <Screen
      footer={
        canRequest ? (
          <Button label="Request a Session" flex onPress={() => router.push({ pathname: '/hub/new-task', params: { invitedId: p.id, name: p.name } })} />
        ) : undefined
      }>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Avatar name={p.name} photo={p.avatar} size={100} round />
        <T size={22} bold style={{ textAlign: 'center' }}>
          {p.name}
        </T>
        <T size={14} muted style={{ textAlign: 'center' }}>
          {[p.headline || p.industry, p.location].filter(Boolean).join(' • ')}
        </T>
        {p.role === 'interviewer' || p.role === 'seeker' ? <RatingLine rating={p.rating} ratings={p.ratings} /> : null}
      </View>

      {p.role === 'interviewer' ? (
        <InfoCard title="Services" icon="mic" color="#B45309">
          <T size={16} bold>
            {p.hourlyRate ? `${rupees(p.hourlyRate)} per hour` : 'Rate on request'}
          </T>
          {p.services?.length ? <SkillTags skills={p.services.map((s) => KIND_LABEL[s as TaskKind]).join(',')} /> : null}
        </InfoCard>
      ) : null}
      {p.about ? (
        <InfoCard title="About" icon="person">
          <T size={14}>{p.about}</T>
        </InfoCard>
      ) : null}
      {p.skills ? (
        <InfoCard title={p.role === 'interviewer' ? 'Expertise' : 'Skills'} icon="bulb" color="#EA580C">
          <SkillTags skills={p.skills} />
        </InfoCard>
      ) : null}
      {experiences.length ? (
        <InfoCard title="Experience" icon="briefcase" color="#7C3AED">
          <ExperienceTimeline items={experiences} />
        </InfoCard>
      ) : null}
      {educations.length ? (
        <InfoCard title="Education" icon="school" color="#16A34A">
          <EducationTimeline items={educations} />
        </InfoCard>
      ) : null}
      {p.projects?.length ? (
        <InfoCard title="Projects" icon="construct" color="#DB2777">
          <ProjectTimeline items={p.projects} />
        </InfoCard>
      ) : null}

      <InfoCard title="Contact" icon="call" color="#0D9488">
        {p.unlocked ? (
          <View style={{ gap: 10 }}>
            <ContactRow icon="mail-outline" text={p.email ?? ''} />
            <ContactRow icon="call-outline" text={p.phone || 'Phone not added'} />
            {p.website ? <ContactRow icon="globe-outline" text={p.website} /> : null}
            <Button label="Send Email" variant="outline" onPress={() => Linking.openURL(`mailto:${p.email}`)} />
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            <T size={13} muted>
              Email and phone are hidden until you unlock this profile.
            </T>
            <Button label={`Unlock Contact (${COST} points)`} onPress={unlock} />
          </View>
        )}
      </InfoCard>
    </Screen>
  );
}

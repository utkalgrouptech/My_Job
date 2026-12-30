import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { AchievementTimeline, CertificationTimeline, EducationTimeline, ExperienceTimeline, ProjectTimeline } from '@/components/experience';
import { Badge, Button, Card, Screen, Section, SkillTags, T, confirmAction } from '@/components/ui';
import { educationsOf, experiencesOf } from '@/lib/experience';
import { timeAgo, useStore } from '@/lib/store';

export default function ReviewApplication() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { applications, jobs, users, orgId, setApplicationStatus } = useStore();

  const app = applications.find((a) => a.id === id);
  const job = jobs.find((j) => j.id === app?.jobId && j.companyId === orgId);
  const seeker = users.find((u) => u.id === app?.seekerId);

  const markViewed = app?.status === 'pending' && !!job;
  useEffect(() => {
    if (markViewed && app) setApplicationStatus(app.id, 'viewed');
  }, [markViewed, app, setApplicationStatus]);

  if (!app || !job || !seeker) {
    return (
      <Screen>
        <T bold>Application not found.</T>
      </Screen>
    );
  }

  const rows: [string, string][] = [
    ['Email', seeker.email],
    ['Phone', seeker.phone],
    ['Location', seeker.location],
  ];

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <T size={22} bold style={{ flex: 1 }}>
          {seeker.name}
        </T>
        <Badge status={app.status} />
      </View>
      {seeker.headline ? <T muted>{seeker.headline}</T> : null}
      <T size={13} muted>
        Applied for {job.title} · {timeAgo(app.createdAt)}
      </T>

      <Card>
        {rows
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <T key={k}>
              <T bold>{k}: </T>
              {v}
            </T>
          ))}
      </Card>

      <Section title="Cover note">
        <T>{app.note || 'No cover note provided.'}</T>
      </Section>
      {seeker.about ? (
        <Section title="About">
          <T>{seeker.about}</T>
        </Section>
      ) : null}
      {seeker.skills ? (
        <Section title="Skills">
          <SkillTags skills={seeker.skills} />
        </Section>
      ) : null}
      {seeker.languages ? (
        <Section title="Languages">
          <SkillTags skills={seeker.languages} />
        </Section>
      ) : null}
      {experiencesOf(seeker).length ? (
        <Section title="Experience">
          <Card>
            <ExperienceTimeline items={experiencesOf(seeker)} />
          </Card>
        </Section>
      ) : null}
      {educationsOf(seeker).length ? (
        <Section title="Education">
          <Card>
            <EducationTimeline items={educationsOf(seeker)} />
          </Card>
        </Section>
      ) : null}
      {seeker.projects.length ? (
        <Section title="Projects">
          <Card>
            <ProjectTimeline items={seeker.projects} />
          </Card>
        </Section>
      ) : null}
      {seeker.certifications.length ? (
        <Section title="Certifications">
          <Card>
            <CertificationTimeline items={seeker.certifications} />
          </Card>
        </Section>
      ) : null}
      {seeker.achievements.length ? (
        <Section title="Achievements">
          <Card>
            <AchievementTimeline items={seeker.achievements} />
          </Card>
        </Section>
      ) : null}

      <Button
        label="Shortlist for Interview"
        disabled={app.status === 'interview'}
        onPress={() =>
          confirmAction(
            'Shortlist for interview?',
            `${seeker.name} will be notified that they are shortlisted for ${job.title}.`,
            () => setApplicationStatus(app.id, 'interview'),
            { confirmLabel: 'Shortlist' },
          )
        }
      />
      <Button
        label="Make Offer"
        variant="success"
        disabled={app.status === 'approved'}
        onPress={() =>
          confirmAction(
            'Make an offer?',
            `${seeker.name} will be notified that they have an offer for ${job.title}.`,
            () => setApplicationStatus(app.id, 'approved'),
            { confirmLabel: 'Make Offer', tone: 'success' },
          )
        }
      />
      <Button
        label="Reject"
        variant="danger"
        disabled={app.status === 'rejected'}
        onPress={() =>
          confirmAction(
            'Reject this application?',
            `${seeker.name} will be notified that they were not selected for ${job.title}.`,
            () => setApplicationStatus(app.id, 'rejected'),
            { confirmLabel: 'Reject', tone: 'danger' },
          )
        }
      />
    </Screen>
  );
}

import { router } from 'expo-router';
import { Linking, Share } from 'react-native';

import { RatingLine } from '@/components/dash';

import {
  AccountFooter,
  ContactRow,
  InfoCard,
  MenuGroup,
  MenuRow,
  NotificationsRow,
  ProfileBanner,
  ProgressCard,
  StatRow,
  notify,
} from '@/components/profile';
import { AchievementTimeline, CertificationTimeline, EducationTimeline, ExperienceTimeline, ProjectTimeline } from '@/components/experience';
import { Button, Screen, SkillTags, T, confirmAction } from '@/components/ui';
import { useStatusBarStyle } from '@/hooks/use-status-bar';
import { config } from '@/lib/config';
import { educationsOf, experiencesOf } from '@/lib/experience';
import { useResource, type Task } from '@/lib/platform';
import { useStore } from '@/lib/store';

/** Star ratings from expert interviews the seeker has approved. */
function VerifiedRatings() {
  const { data } = useResource<{ tasks: Task[] }>('/tasks');
  const rated = (data?.tasks ?? []).filter((t) => t.status === 'done' && t.feedback.rating);
  const average = rated.length ? rated.reduce((s, t) => s + t.feedback.rating, 0) / rated.length : 0;
  return (
    <InfoCard title="Verified Interview Ratings" icon="ribbon" color="#D97706">
      <RatingLine rating={average} ratings={rated.length} />
      {rated.length ? (
        <Button
          label="Share on LinkedIn & more"
          variant="outline"
          onPress={() => Share.share({ message: `I am rated ${average.toFixed(1)}/5 by domain experts on MyJob (${rated.length} interview(s)).` })}
        />
      ) : (
        <Button label="Book a Mock Interview" variant="outline" onPress={() => router.push('/hub/new-task')} />
      )}
    </InfoCard>
  );
}

export default function SeekerProfile() {
  useStatusBarStyle('light'); // blue banner / photo at the top
  const { user, applications, logout, deleteAccount } = useStore();
  if (!user) return null;

  const mine = applications.filter((a) => a.seekerId === user.id);
  const experiences = experiencesOf(user);
  const educations = educationsOf(user);
  const fields: [string, string][] = [
    ['a headline', user.headline],
    ['your phone number', user.phone],
    ['your location', user.location],
    ['an About section', user.about],
    ['your skills', user.skills],
    ['your languages', user.languages],
    ['your experience', experiences.length ? 'yes' : ''],
    ['your education', educations.length ? 'yes' : ''],
    ['your projects', user.projects.length ? 'yes' : ''],
    ['your certifications', user.certifications.length ? 'yes' : ''],
    ['your achievements', user.achievements.length ? 'yes' : ''],
  ];
  const missing = fields.filter(([, v]) => !v.trim()).map(([k]) => k);
  const percent = Math.round(((fields.length - missing.length + 1) / (fields.length + 1)) * 100);
  const edit = () => router.push('/seeker/edit-profile');

  return (
    <Screen style={{ paddingTop: 0 }}>
      <ProfileBanner
        name={user.name}
        photo={user.avatar}
        subtitle={user.headline || 'Add a headline to introduce yourself'}
        location={user.location}
        onEdit={edit}
        backTo="/seeker"
        cover={user.cover}
      />

      <StatRow
        stats={[
          { label: 'Applied', value: mine.length },
          { label: 'Interviews', value: mine.filter((a) => a.status === 'interview').length },
          { label: 'Offers', value: mine.filter((a) => a.status === 'approved').length },
          { label: 'Saved', value: user.savedJobs.length },
        ]}
      />

      <ProgressCard percent={percent} missing={missing} onPress={edit} />

      <VerifiedRatings />
      <InfoCard title="College" icon="school" color="#0F766E" onEdit={edit} empty="Link your college with the code from your placement cell.">
        {user.collegeName ? <T size={14}>{user.collegeName}</T> : undefined}
      </InfoCard>

      <InfoCard title="About Me" icon="person" onEdit={edit} empty="Tell employers about yourself.">
        {user.about ? <T size={14} color="#2C3A6B">{user.about}</T> : undefined}
      </InfoCard>
      <InfoCard title="Skills" icon="bulb" color="#EA580C" onEdit={edit} empty="Add skills so recruiters can find you.">
        {user.skills ? <SkillTags skills={user.skills} /> : undefined}
      </InfoCard>
      <InfoCard title="Languages" icon="language" color="#0891B2" onEdit={edit} empty="Add the languages you speak.">
        {user.languages ? <SkillTags skills={user.languages} /> : undefined}
      </InfoCard>
      <InfoCard title="Experience" icon="briefcase" color="#7C3AED" onEdit={edit} empty="Add your work experience.">
        {experiences.length ? <ExperienceTimeline items={experiences} /> : undefined}
      </InfoCard>
      <InfoCard title="Education" icon="school" color="#16A34A" onEdit={edit} empty="Add your education.">
        {educations.length ? <EducationTimeline items={educations} /> : undefined}
      </InfoCard>
      <InfoCard title="Projects" icon="construct" color="#DB2777" onEdit={edit} empty="Show off projects you have built.">
        {user.projects.length ? <ProjectTimeline items={user.projects} /> : undefined}
      </InfoCard>
      <InfoCard title="Certifications" icon="ribbon" color="#D97706" onEdit={edit} empty="Add certificates and licences you have earned.">
        {user.certifications.length ? <CertificationTimeline items={user.certifications} /> : undefined}
      </InfoCard>
      <InfoCard title="Achievements" icon="trophy" color="#CA8A04" onEdit={edit} empty="Add awards, competition wins and honours.">
        {user.achievements.length ? <AchievementTimeline items={user.achievements} /> : undefined}
      </InfoCard>
      <InfoCard title="Contact" icon="call" color="#0D9488">
        <ContactRow icon="mail-outline" text={user.email} />
        <ContactRow icon="call-outline" text={user.phone || 'Phone not added'} />
        <ContactRow icon="location-outline" text={user.location || 'Location not added'} />
      </InfoCard>

      <MenuGroup title="My Activity">
        <MenuRow icon="briefcase" label="My Applications" onPress={() => router.navigate('/seeker/applications')} />
        <MenuRow icon="heart" color="#E11D48" label="Saved Jobs" onPress={() => router.navigate('/seeker/saved')} last />
      </MenuGroup>

      <MenuGroup title="Settings">
        <MenuRow icon="person-circle" label="Edit Profile" onPress={edit} />
        <MenuRow icon="star" color="#D97706" label="Points" onPress={() => router.push('/hub/wallet')} />
        <NotificationsRow />
        <MenuRow icon="key" color="#7C3AED" label="Change Password" onPress={() => router.push('/seeker/change-password')} last />
      </MenuGroup>

      <MenuGroup title="Support">
        {config.supportEmail ? (
          <MenuRow icon="help-buoy" color="#0D9488" label="Help & Support" onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)} />
        ) : null}
        <MenuRow
          icon="shield-checkmark"
          color="#16A34A"
          label="Privacy & Terms"
          onPress={() => notify('Privacy & Terms', 'MyJob only stores the details you add to your profile and the applications you submit. You can delete your account at any time.')}
        />
        <MenuRow icon="information-circle" color="#64748B" label="About MyJob" onPress={() => notify('MyJob', `Version ${config.appVersion}\nFind your dream job. Build a better future.`)} last />
      </MenuGroup>

      <AccountFooter
        onLogout={() => confirmAction('Log out?', 'You can log back in anytime.', logout)}
        onDelete={() =>
          confirmAction('Delete account?', 'This permanently removes your profile and applications.', deleteAccount)
        }
      />
    </Screen>
  );
}

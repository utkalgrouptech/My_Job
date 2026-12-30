import { router } from 'expo-router';
import { Linking } from 'react-native';

import { RatingLine } from '@/components/dash';
import {
  AccountFooter,
  ContactRow,
  InfoCard,
  MenuGroup,
  MenuRow,
  NotificationsRow,
  ProfileBanner,
  notify,
} from '@/components/profile';
import { Screen, SkillTags, T, confirmAction } from '@/components/ui';
import { useStatusBarStyle } from '@/hooks/use-status-bar';
import { config } from '@/lib/config';
import { KIND_LABEL, rupees, useResource, type Task, type TaskKind } from '@/lib/platform';
import { useStore } from '@/lib/store';

/** Average of the ratings clients gave an interviewer for finished work. */
function MyRating() {
  const { data } = useResource<{ tasks: Task[] }>('/tasks');
  const rated = (data?.tasks ?? []).filter((t) => t.status === 'done' && t.ownerRating);
  const average = rated.length ? rated.reduce((s, t) => s + t.ownerRating, 0) / rated.length : 0;
  return <RatingLine rating={average} ratings={rated.length} />;
}

/** Profile tab of colleges and freelance interviewers. */
export function RoleProfile() {
  useStatusBarStyle('light'); // blue banner / photo at the top
  const { user, logout, deleteAccount } = useStore();
  if (!user) return null;
  const college = user.role === 'college';
  const edit = () => router.push('/hub/edit-profile');

  return (
    <Screen style={{ paddingTop: 0 }}>
      <ProfileBanner
        name={user.name}
        photo={user.avatar}
        subtitle={college ? 'College' : user.headline || 'Freelance interviewer'}
        location={user.location}
        onEdit={edit}
        backTo={college ? '/college' : '/interviewer'}
        cover={user.cover}
      />

      {college ? (
        <>
          <InfoCard title="About the College" icon="school" color="#0F766E" onEdit={edit} empty="Describe your college and placement cell.">
            {user.about ? <T size={14}>{user.about}</T> : undefined}
          </InfoCard>
          <InfoCard title="Website" icon="globe" color="#4338CA" onEdit={edit} empty="Add your website.">
            {user.website ? <T size={14}>{user.website}</T> : undefined}
          </InfoCard>
        </>
      ) : (
        <>
          <InfoCard title="Services & Rate" icon="cash" color="#B45309" onEdit={edit}>
            <T size={18} bold>
              {user.hourlyRate ? `${rupees(user.hourlyRate)} per hour` : 'Set your hourly rate'}
            </T>
            {user.services.length ? <SkillTags skills={user.services.map((s) => KIND_LABEL[s as TaskKind]).join(',')} /> : null}
            <MyRating />
          </InfoCard>
          <InfoCard title="Expertise" icon="bulb" color="#EA580C" onEdit={edit} empty="Add the domains you interview in.">
            {user.skills ? <SkillTags skills={user.skills} /> : undefined}
          </InfoCard>
          <InfoCard title="About Me" icon="person" onEdit={edit} empty="Introduce yourself to clients.">
            {user.about ? <T size={14}>{user.about}</T> : undefined}
          </InfoCard>
        </>
      )}

      <InfoCard title="Contact" icon="call" color="#0D9488" onEdit={edit}>
        <ContactRow icon="mail-outline" text={user.email} />
        <ContactRow icon="call-outline" text={user.phone || 'Phone not added'} />
        <ContactRow icon="location-outline" text={user.location || 'Location not added'} />
      </InfoCard>

      <MenuGroup title="Settings">
        <MenuRow icon="person-circle" label="Edit Profile" onPress={edit} />
        <MenuRow icon="star" color="#D97706" label="Points & Payouts" onPress={() => router.push('/hub/wallet')} />
        <NotificationsRow />
        <MenuRow icon="key" color="#7C3AED" label="Change Password" onPress={() => router.push('/hub/change-password')} last />
      </MenuGroup>

      <MenuGroup title="Support">
        {config.supportEmail ? (
          <MenuRow icon="help-buoy" color="#0D9488" label="Help & Support" onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)} />
        ) : null}
        <MenuRow
          icon="information-circle"
          color="#64748B"
          label="About MyJob"
          onPress={() => notify('MyJob', `Version ${config.appVersion}\nSpeed up hiring with expert interviews.`)}
          last
        />
      </MenuGroup>

      <AccountFooter
        onLogout={() => confirmAction('Log out?', 'You can log back in anytime.', logout)}
        onDelete={() =>
          confirmAction(
            'Delete account?',
            college
              ? 'This permanently removes your college account. Student accounts stay, but are unlinked.'
              : 'This permanently removes your profile, bids and history.',
            deleteAccount,
          )
        }
      />
    </Screen>
  );
}

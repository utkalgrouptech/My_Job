import { router } from 'expo-router';
import { Linking } from 'react-native';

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
import { Screen, T, confirmAction } from '@/components/ui';
import { useStatusBarStyle } from '@/hooks/use-status-bar';
import { config } from '@/lib/config';
import { useStore } from '@/lib/store';

function SupportGroup() {
  return (
    <MenuGroup title="Support">
      {config.supportEmail ? (
        <MenuRow icon="help-buoy" color="#0D9488" label="Help & Support" onPress={() => Linking.openURL(`mailto:${config.supportEmail}`)} />
      ) : null}
      <MenuRow
        icon="shield-checkmark"
        color="#16A34A"
        label="Privacy & Terms"
        onPress={() => notify('Privacy & Terms', 'MyJob only stores the details you add and the jobs you post. Account owners can delete their account at any time.')}
      />
      <MenuRow icon="information-circle" color="#64748B" label="About MyJob" onPress={() => notify('MyJob', `Version ${config.appVersion}\nFind your dream job. Build a better future.`)} last />
    </MenuGroup>
  );
}

export default function CompanyProfile() {
  useStatusBarStyle('light'); // blue banner / photo at the top
  const { user, users, orgId, isOwner, team, jobs, applications, logout, deleteAccount } = useStore();
  if (!user) return null;

  const org = users.find((u) => u.id === orgId) ?? user;
  const mine = jobs.filter((j) => j.companyId === orgId);
  const ids = new Set(mine.map((j) => j.id));
  const apps = applications.filter((a) => ids.has(a.jobId));
  const edit = () => router.push('/company/edit-profile');

  // ---------- HR member view ----------
  if (!isOwner) {
    return (
      <Screen style={{ paddingTop: 0 }}>
        <ProfileBanner
          name={user.name}
          photo={user.avatar}
          subtitle={`${user.headline || 'HR Member'} • ${org.name}`}
          location={user.location || org.location}
          onEdit={edit}
          backTo="/company"
          cover={user.cover || org.cover}
        />

        <StatRow
          icons={['create', 'briefcase', 'people']}
          stats={[
            { label: 'Posted by me', value: mine.filter((j) => j.postedBy === user.id).length },
            { label: 'Active Jobs', value: mine.filter((j) => j.status === 'open').length },
            { label: 'Applicants', value: apps.length },
          ]}
        />

        <InfoCard title={`Working for ${org.name}`} icon="business">
          <T size={14} color="#2C3A6B">{org.about || 'No company description yet.'}</T>
          <T size={12} muted>
            You can post and edit jobs and review candidates. The company owner manages team access and company details.
          </T>
        </InfoCard>
        <InfoCard title="My Contact" icon="call" color="#0D9488" onEdit={edit}>
          <ContactRow icon="mail-outline" text={user.email} />
          <ContactRow icon="call-outline" text={user.phone || 'Phone not added'} />
        </InfoCard>

        <MenuGroup title="Hiring">
          <MenuRow icon="add-circle" label="Post a New Job" onPress={() => router.push('/company/post')} />
          <MenuRow icon="briefcase" color="#7C3AED" label="Job Postings" onPress={() => router.navigate('/company/jobs')} />
          <MenuRow icon="people" color="#16A34A" label="Applicants" onPress={() => router.navigate('/company/applicants')} last />
        </MenuGroup>

        <MenuGroup title="Settings">
          <MenuRow icon="person-circle" label="Edit My Profile" onPress={edit} />
          <NotificationsRow />
          <MenuRow icon="key" color="#7C3AED" label="Change Password" onPress={() => router.push('/company/change-password')} last />
        </MenuGroup>

        <SupportGroup />

        <AccountFooter
          onLogout={() => confirmAction('Log out?', 'You can log back in anytime.', logout)}
          onDelete={() => confirmAction('Delete my login?', 'This removes your HR login. Jobs you posted stay with the company.', deleteAccount)}
        />
      </Screen>
    );
  }

  // ---------- Owner view ----------
  const fields: [string, string][] = [
    ['your industry', user.industry],
    ['company size', user.size],
    ['your location', user.location],
    ['your website', user.website],
    ['a contact phone', user.phone],
    ['an About section', user.about],
  ];
  const missing = fields.filter(([, v]) => !v.trim()).map(([k]) => k);
  const percent = Math.round(((fields.length - missing.length + 1) / (fields.length + 1)) * 100);
  const activeHr = team.filter((m) => m.active).length;

  return (
    <Screen style={{ paddingTop: 0 }}>
      <ProfileBanner
        name={user.name}
        photo={user.avatar}
        subtitle={
          [user.industry, user.size && `${user.size} employees`].filter(Boolean).join(' • ') ||
          'Add your industry'
        }
        location={user.location}
        onEdit={edit}
        backTo="/company"
        cover={user.cover}
        editLabel="Edit Company"
        title="Company Profile"
      />

      <StatRow
        icons={['briefcase', 'people', 'chatbubbles', 'trophy']}
        stats={[
          { label: 'Active Jobs', value: mine.filter((j) => j.status === 'open').length },
          { label: 'Applicants', value: apps.length },
          { label: 'Interviews', value: apps.filter((a) => a.status === 'interview').length },
          { label: 'Offers', value: apps.filter((a) => a.status === 'approved').length },
        ]}
      />

      <ProgressCard percent={percent} missing={missing} onPress={edit} />

      <InfoCard title="About the Company" icon="business" onEdit={edit} empty="Tell candidates about your company.">
        {user.about ? <T size={14} color="#2C3A6B">{user.about}</T> : undefined}
      </InfoCard>
      <InfoCard title="Contact" icon="call" color="#0D9488" onEdit={edit}>
        <ContactRow icon="mail-outline" text={user.email} />
        <ContactRow icon="call-outline" text={user.phone || 'Phone not added'} />
        <ContactRow icon="globe-outline" text={user.website || 'Website not added'} />
        <ContactRow icon="location-outline" text={user.location || 'Location not added'} />
      </InfoCard>

      <MenuGroup title="Team & Access">
        <MenuRow
          icon="shield-half"
          color="#7C3AED"
          label="Manage HR Access"
          onPress={() => router.push('/company/team')}
          right={
            <T size={13} bold color="#7C3AED">
              {activeHr}/{team.length} active
            </T>
          }
          last
        />
      </MenuGroup>

      <MenuGroup title="Hiring">
        <MenuRow icon="add-circle" label="Post a New Job" onPress={() => router.push('/company/post')} />
        <MenuRow icon="briefcase" color="#7C3AED" label="My Job Postings" onPress={() => router.navigate('/company/jobs')} />
        <MenuRow icon="people" color="#16A34A" label="Applicants" onPress={() => router.navigate('/company/applicants')} last />
      </MenuGroup>

      <MenuGroup title="Settings">
        <MenuRow icon="business" label="Edit Company Profile" onPress={edit} />
        <MenuRow icon="star" color="#D97706" label="Points" onPress={() => router.push('/hub/wallet')} />
        <NotificationsRow />
        <MenuRow icon="key" color="#7C3AED" label="Change Password" onPress={() => router.push('/company/change-password')} last />
      </MenuGroup>

      <SupportGroup />

      <AccountFooter
        onLogout={() => confirmAction('Log out?', 'You can log back in anytime.', logout)}
        onDelete={() =>
          confirmAction('Delete account?', 'This permanently removes your company, HR logins, job postings and applications.', deleteAccount)
        }
      />
    </Screen>
  );
}

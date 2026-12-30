import { RoleTabs } from '@/components/role-tabs';
import { ROLE_META } from '@/lib/roles';

export default function SeekerTabs() {
  return (
    <RoleTabs
      home="/seeker"
      color={ROLE_META.seeker.color}
      tabs={[
        { name: 'index', label: 'Home', icon: 'home' },
        { name: 'saved', label: 'Saved', title: 'Saved Jobs', icon: 'heart' },
        { name: 'applications', label: 'Applied', title: 'My Applications', icon: 'briefcase' },
        { name: 'sessions', label: 'Experts', title: 'Experts & Sessions', icon: 'videocam' },
        { name: 'profile', label: 'Profile', icon: 'person' },
      ]}
    />
  );
}

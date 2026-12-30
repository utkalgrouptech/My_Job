import { RoleTabs } from '@/components/role-tabs';
import { ROLE_META } from '@/lib/roles';

export default function CollegeTabs() {
  return (
    <RoleTabs
      home="/college"
      color={ROLE_META.college.color}
      tabs={[
        { name: 'index', label: 'Home', icon: 'grid' },
        { name: 'students', label: 'Students', title: 'My Students', icon: 'people' },
        { name: 'sessions', label: 'Sessions', title: 'Training & Mocks', icon: 'videocam' },
        { name: 'profile', label: 'Profile', icon: 'person' },
      ]}
    />
  );
}

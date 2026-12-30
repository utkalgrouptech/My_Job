import { RoleTabs } from '@/components/role-tabs';
import { ROLE_META } from '@/lib/roles';

export default function CompanyTabs() {
  return (
    <RoleTabs
      home="/company"
      color={ROLE_META.company.color}
      tabs={[
        { name: 'index', label: 'Home', icon: 'grid' },
        { name: 'jobs', label: 'Jobs', title: 'My Job Postings', icon: 'briefcase' },
        { name: 'applicants', label: 'Applicants', title: 'Applicants', icon: 'people' },
        { name: 'sessions', label: 'Interviews', title: 'Expert Interviews', icon: 'videocam' },
        { name: 'profile', label: 'Profile', icon: 'person' },
      ]}
    />
  );
}

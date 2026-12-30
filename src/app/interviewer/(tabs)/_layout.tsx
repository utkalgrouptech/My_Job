import { RoleTabs } from '@/components/role-tabs';
import { ROLE_META } from '@/lib/roles';

export default function InterviewerTabs() {
  return (
    <RoleTabs
      home="/interviewer"
      color={ROLE_META.interviewer.color}
      tabs={[
        { name: 'index', label: 'Home', icon: 'grid' },
        { name: 'find', label: 'Find Work', title: 'Open Requests', icon: 'search' },
        { name: 'work', label: 'My Work', title: 'My Work', icon: 'briefcase' },
        { name: 'profile', label: 'Profile', icon: 'person' },
      ]}
    />
  );
}

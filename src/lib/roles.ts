import type { Ionicons } from '@expo/vector-icons';

/** The four logins. HR members use the company one. */
export type AccountKind = 'seeker' | 'college' | 'company' | 'interviewer';

export const KINDS: AccountKind[] = ['seeker', 'college', 'company', 'interviewer'];

export const ROLE_META: Record<
  AccountKind,
  {
    label: string;
    tagline: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    gradient: readonly [string, string];
    nameLabel: string;
    namePlaceholder: string;
    demo: string;
  }
> = {
  seeker: {
    label: 'Job Seeker',
    tagline: 'Apply to jobs, practise with experts, showcase ratings',
    icon: 'person',
    color: '#0B63F6',
    gradient: ['#0A47C2', '#0B63F6'],
    nameLabel: 'Full name',
    namePlaceholder: 'Jane Doe',
    demo: 'rahul@demo.test',
  },
  college: {
    label: 'College',
    tagline: 'Track student placements and arrange training',
    icon: 'school',
    color: '#0F766E',
    gradient: ['#115E59', '#0F766E'],
    nameLabel: 'College name',
    namePlaceholder: 'Institute of Technology',
    demo: 'college@demo.test',
  },
  company: {
    label: 'Company',
    tagline: 'Post jobs and hire pre-screened candidates',
    icon: 'business',
    color: '#4338CA',
    gradient: ['#3730A3', '#4F46E5'],
    nameLabel: 'Company name',
    namePlaceholder: 'Acme Inc.',
    demo: 'hr@google.test',
  },
  interviewer: {
    label: 'Freelance Interviewer',
    tagline: 'Interview, coach and earn on your schedule',
    icon: 'mic',
    color: '#B45309',
    gradient: ['#7C2D12', '#B45309'],
    nameLabel: 'Full name',
    namePlaceholder: 'Jane Doe',
    demo: 'interviewer@demo.test',
  },
};

export const isKind = (v: unknown): v is AccountKind => KINDS.includes(v as AccountKind);

/** The home screen of a signed-in user. */
export function homeOf(role: string | undefined) {
  if (role === 'company' || role === 'hr') return '/company' as const;
  if (role === 'college') return '/college' as const;
  if (role === 'interviewer') return '/interviewer' as const;
  return '/seeker' as const;
}

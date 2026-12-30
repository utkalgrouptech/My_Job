import { Redirect } from 'expo-router';

import { homeOf } from '@/lib/roles';
import { useStore } from '@/lib/store';

export default function Index() {
  const { user, onboarded } = useStore();
  if (!user) return <Redirect href={onboarded ? '/auth/welcome' : '/auth/onboarding'} />;
  return <Redirect href={homeOf(user.role)} />;
}

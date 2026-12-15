import { router } from 'expo-router';

import Onboarding from '../onboarding';

export default function Index() {
  return <Onboarding onComplete={() => router.replace('/vehicle')} />;
}

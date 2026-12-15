import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback } from 'react';

import Profile from '../../profile';

export default function ProfileScreen() {
  // Other tabs start on a navy header; only this screen is light at the top.
  useFocusEffect(useCallback(() => {
    setStatusBarStyle('dark');
    return () => setStatusBarStyle('light');
  }, []));
  return <Profile />;
}

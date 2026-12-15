import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import { CarFront } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../theme';

export default function WorkshopTabs() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenListeners={{ tabPress: () => { void Haptics.selectionAsync(); } }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.orange,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
          height: 64 + bottom,
          paddingTop: 7,
          paddingBottom: bottom + 4,
          elevation: 0,
        },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 12 },
        tabBarBadgeStyle: { backgroundColor: colors.orange, color: colors.white },
      }}>
      <Tabs.Screen name="vehicle" options={{
        title: 'Moje auto',
        tabBarIcon: ({ color }) => <CarFront color={color} size={25} />,
      }} />
    </Tabs>
  );
}

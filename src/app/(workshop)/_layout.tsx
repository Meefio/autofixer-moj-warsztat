import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import { CarFront, ShoppingCart, Wrench } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '../../cart';
import { colors } from '../../theme';

export default function WorkshopTabs() {
  const { bottom } = useSafeAreaInsets();
  const items = useCart();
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
      <Tabs.Screen name="mechanic" options={{
        title: 'Mechanik AI',
        tabBarIcon: ({ color }) => <Wrench color={color} size={24} />,
      }} />
      <Tabs.Screen name="basket" options={{
        title: 'Koszyk',
        tabBarBadge: items.length || undefined,
        tabBarIcon: ({ color }) => <ShoppingCart color={color} size={24} />,
      }} />
    </Tabs>
  );
}

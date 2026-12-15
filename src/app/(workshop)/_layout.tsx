import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router/js-tabs';
import { CarFront, ShoppingCart, User, Wrench } from 'lucide-react-native';
import { StyleSheet, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '../../cart';
import { colors } from '../../theme';

type IconProps = { color: ColorValue; focused: boolean };

// Contour icons; the active tab gets the same icon filled in the accent colour.
const fill = ({ color, focused }: IconProps) => (focused ? color : 'none');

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
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.line,
          height: 54 + bottom,
          paddingTop: 6,
          paddingBottom: bottom + 4,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '500', letterSpacing: 0.1 },
        tabBarBadgeStyle: { backgroundColor: colors.orange, color: colors.white },
      }}>
      <Tabs.Screen name="vehicle" options={{
        title: 'Moje auto',
        tabBarIcon: (props) => <CarFront color={props.color} fill={fill(props)} size={24} strokeWidth={1.8} />,
      }} />
      <Tabs.Screen name="mechanic" options={{
        title: 'Mechanik AI',
        tabBarIcon: (props) => <Wrench color={props.color} fill={fill(props)} size={23} strokeWidth={1.8} />,
      }} />
      <Tabs.Screen name="basket" options={{
        title: 'Koszyk',
        tabBarBadge: items.length || undefined,
        tabBarIcon: (props) => <ShoppingCart color={props.color} fill={fill(props)} size={23} strokeWidth={1.8} />,
      }} />
      <Tabs.Screen name="profile" options={{
        title: 'Profil',
        tabBarIcon: (props) => <User color={props.color} fill={fill(props)} size={24} strokeWidth={1.8} />,
      }} />
    </Tabs>
  );
}

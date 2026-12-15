import { Bell, CircleHelp, Plus, Ruler, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import car from '../data/car.json';
import { colors, fonts } from '../theme';
import CarImage from '../ui/CarImage';
import { Group, Row } from './Row';

export default function Profile() {
  const [notifications, setNotifications] = useState(true);

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" style={styles.title}>Profil</Text>

        <View style={styles.driver}>
          <View style={styles.avatar} accessibilityLabel="Inicjały JK">
            <Text style={styles.initials}>JK</Text>
          </View>
          <View style={styles.driverText}>
            <Text style={styles.driverName}>Kierowca</Text>
            <Text style={styles.caption}>Konto Autofixer</Text>
          </View>
        </View>

        <Group title="Moje auta">
          <View style={[styles.car, styles.separator]} accessible accessibilityLabel={`${car.brand} ${car.model}, ${car.year}, ${car.engine}, ${car.power} KM`}>
            <CarImage style={styles.thumb} />
            <View style={styles.carText}>
              <Text style={styles.carName}>{car.brand} {car.model}</Text>
              <Text style={styles.caption}>{car.year} · {car.engine} · {car.power} KM</Text>
            </View>
          </View>
          <View
            style={[styles.car, styles.disabled]}
            accessible
            accessibilityLabel="Dodaj auto, wkrótce"
            accessibilityState={{ disabled: true }}>
            <View style={styles.add}>
              <Plus color={colors.muted} size={20} strokeWidth={2} />
            </View>
            <Text style={[styles.carName, styles.addLabel]}>Dodaj auto</Text>
            <Text style={styles.caption}>Wkrótce</Text>
          </View>
        </Group>

        <Group title="Ustawienia">
          <Row
            icon={Bell}
            label="Powiadomienia"
            accessory={(
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: colors.line, true: colors.orange }}
                thumbColor={colors.white}
                ios_backgroundColor={colors.line}
                accessibilityLabel="Powiadomienia"
              />
            )}
          />
          <Row icon={Ruler} label="Jednostki" value="km, l/100 km" chevron />
          <Row icon={ShieldCheck} label="Prywatność" chevron />
          <Row icon={CircleHelp} label="Pomoc" chevron last />
        </Group>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 32, gap: 28 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 32,
    letterSpacing: -0.8,
    color: colors.navy,
    paddingHorizontal: 4,
  },
  driver: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 4 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: fonts.semiBold, fontSize: 22, letterSpacing: 0.5, color: colors.white },
  driverText: { flex: 1, gap: 2 },
  driverName: { fontFamily: fonts.semiBold, fontSize: 21, letterSpacing: -0.3, color: colors.navy },
  caption: { fontSize: 15, color: colors.muted },
  car: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, minHeight: 68, paddingVertical: 10 },
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  thumb: { width: 72, height: 36 },
  carText: { flex: 1, gap: 2 },
  carName: { fontSize: 17, fontWeight: '600', letterSpacing: -0.3, color: colors.navy },
  disabled: { opacity: 0.5 },
  add: {
    width: 72,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addLabel: { flex: 1, fontWeight: '400', color: colors.muted },
});

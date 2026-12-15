import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import SmallSheet, { fieldStyles, useSmallSheet } from '../expenses/SmallSheet';
import { colors } from '../theme';
import { updateMileage, useMileage } from './mileage';

export default function MileageSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const sheet = useSmallSheet(visible, onClose);
  const mileage = useMileage();
  const [text, setText] = useState('');

  const value = /^\d+$/.test(text) ? Number(text) : null;
  const tooLow = value !== null && value < mileage.km;
  const canSave = value !== null && !tooLow;

  function save() {
    if (value === null || tooLow) return;
    updateMileage(value);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    sheet.close({ silent: true, then: () => setText('') });
  }

  return (
    <SmallSheet
      visible={visible}
      sheet={sheet}
      title="Aktualizuj przebieg"
      saveLabel="Zapisz przebieg"
      canSave={canSave}
      onSave={save}>
      <View style={fieldStyles.group}>
        <Text style={fieldStyles.label}>Przebieg teraz</Text>
        <View style={[fieldStyles.box, tooLow && fieldStyles.error]}>
          <TextInput
            value={text}
            onChangeText={(next) => setText(next.replace(/\D/g, '').slice(0, 7))}
            placeholder={mileage.km.toLocaleString('pl-PL')}
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            accessibilityLabel="Przebieg w kilometrach"
            returnKeyType="done"
            onSubmitEditing={save}
            style={fieldStyles.input}
          />
          <Text style={fieldStyles.unit}>km</Text>
        </View>
        {tooLow ? (
          <Text style={fieldStyles.hint}>
            Przebieg nie może być mniejszy niż obecny ({mileage.km.toLocaleString('pl-PL')} km).
          </Text>
        ) : (
          <Text style={fieldStyles.note}>Obecnie {mileage.km.toLocaleString('pl-PL')} km.</Text>
        )}
      </View>
    </SmallSheet>
  );
}

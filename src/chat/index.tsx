import * as Haptics from 'expo-haptics';
import { ArrowUp, RotateCcw, Wrench } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import PartCard from '../parts/PartCard';
import VehicleHeader from '../parts/VehicleHeader';
import { colors, fonts } from '../theme';
import { containsVin, type Turn } from './protocol';
import useChat from './useChat';

type ChatProps = {
  items: string[];
  onAdd: (id: string) => void;
};

const suggestions = [
  'Stuka z przodu na nierównościach',
  'Piszczą hamulce przy zatrzymaniu',
  'Parują szyby i czuć stęchliznę',
];

function Answer({ turn, items, onAdd, onRetry }: {
  turn: Turn;
  items: string[];
  onAdd: (id: string) => void;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.answer}>
      {(turn.text || turn.state !== 'failed') && <View style={styles.bubble}>
        <View style={styles.author}>
          <Wrench size={15} color={colors.orange} />
          <Text style={styles.authorLabel}>Mechanik AI</Text>
        </View>
        {turn.text ? (
          <Text style={styles.answerText}>{turn.text}</Text>
        ) : turn.state === 'pending' ? (
          <Text style={styles.waiting}>Mechanik analizuje objawy…</Text>
        ) : null}
        {turn.state === 'complete' && turn.confidence !== undefined && (
          <View style={styles.confidence}>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${turn.confidence}%` }]} />
            </View>
            <Text style={styles.confidenceLabel}>Pewność diagnozy {turn.confidence}%</Text>
          </View>
        )}
      </View>}
      {turn.state === 'complete' && turn.parts.map((part) => (
        <PartCard key={part.id} part={part} added={items.includes(part.id)} onAdd={onAdd} />
      ))}
      {turn.state === 'failed' && (
        <View style={styles.error} accessibilityLiveRegion="polite">
          <Text style={styles.errorText}>{turn.error}</Text>
          {onRetry && <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
            <RotateCcw size={17} color={colors.navy} />
            <Text style={styles.retryLabel}>Spróbuj ponownie</Text>
          </Pressable>}
        </View>
      )}
    </View>
  );
}

export default function Chat({ items, onAdd }: ChatProps) {
  const { turns, pending, send } = useChat();
  const [draft, setDraft] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const hasVin = containsVin(draft);
  const ready = !pending && !!draft.trim() && !hasVin && draft.length <= 500;
  const last = turns[turns.length - 1];

  useEffect(() => {
    if (last?.state !== 'pending') {
      if (last?.state === 'complete') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (last?.state === 'failed') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [last?.state]);

  function ask(question: string) {
    const text = question.trim();
    if (pending || !text || containsVin(text)) return;
    void Haptics.selectionAsync();
    setDraft('');
    void send(text);
  }

  return (
    <View style={styles.screen}>
      <VehicleHeader title="Mechanik AI" />
      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScrollView
          ref={scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={styles.content}>
          {turns.length === 0 && (
            <View style={styles.intro}>
              <Text style={styles.introTitle}>Co dzieje się z autem?</Text>
              <Text style={styles.introText}>
                Opisz objaw własnymi słowami. Mechanik dopyta o szczegóły i dobierze części pasujące do Twojego auta.
              </Text>
              <View style={styles.suggestions}>
                {suggestions.map((text) => (
                  <Pressable
                    key={text}
                    accessibilityRole="button"
                    onPress={() => ask(text)}
                    style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}>
                    <Text style={styles.suggestionText}>{text}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
          {turns.map((turn, index) => (
            <View key={index} style={styles.turn}>
              <View style={styles.question}>
                <Text style={styles.questionText}>{turn.question}</Text>
              </View>
              <Answer turn={turn} items={items} onAdd={onAdd} onRetry={index === turns.length - 1 ? () => ask(turn.question) : undefined} />
            </View>
          ))}
        </ScrollView>
        {hasVin && (
          <Text style={styles.vinHint}>Nie wpisuj numeru VIN. Mechanik zna już Twoje auto.</Text>
        )}
        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Opisz objaw"
            placeholderTextColor={colors.muted}
            maxLength={500}
            multiline
            style={styles.input}
            accessibilityLabel="Wiadomość do mechanika"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Wyślij"
            accessibilityState={{ disabled: !ready }}
            disabled={!ready}
            onPress={() => ask(draft)}
            style={({ pressed }) => [styles.send, !ready && styles.sendDisabled, pressed && styles.pressed]}>
            <ArrowUp size={22} color={colors.white} strokeWidth={2.4} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  content: { flexGrow: 1, padding: 20, gap: 20 },
  intro: { gap: 10, paddingTop: 8 },
  introTitle: { fontFamily: fonts.bold, fontSize: 24, letterSpacing: -0.6, color: colors.navy },
  introText: { fontSize: 17, lineHeight: 25, color: colors.muted },
  suggestions: { gap: 10, marginTop: 10 },
  suggestion: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    borderRadius: 22,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  suggestionText: { fontSize: 16, color: colors.navy, fontWeight: '600' },
  turn: { gap: 12 },
  question: {
    alignSelf: 'flex-end',
    maxWidth: '82%',
    backgroundColor: colors.navy,
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingVertical: 11,
    paddingHorizontal: 15,
  },
  questionText: { color: colors.white, fontSize: 16, lineHeight: 23 },
  answer: { gap: 12 },
  bubble: {
    alignSelf: 'stretch',
    backgroundColor: colors.white,
    borderRadius: 20,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 15,
    gap: 8,
  },
  author: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  authorLabel: { fontFamily: fonts.semiBold, fontSize: 13, color: colors.muted },
  answerText: { color: colors.navy, fontSize: 16, lineHeight: 24 },
  waiting: { color: colors.muted, fontSize: 16, lineHeight: 24 },
  confidence: { gap: 6, marginTop: 4 },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.orange },
  confidenceLabel: { fontSize: 14, color: colors.muted, fontWeight: '600' },
  error: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.red,
    backgroundColor: colors.white,
    padding: 14,
    gap: 10,
  },
  errorText: { color: colors.red, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  retry: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 44 },
  retryLabel: { color: colors.navy, fontSize: 16, fontWeight: '700' },
  vinHint: { color: colors.red, fontSize: 14, paddingHorizontal: 20, paddingBottom: 6 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    borderRadius: 23,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    fontSize: 16,
    color: colors.navy,
  },
  send: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.35 },
  pressed: { transform: [{ scale: 0.96 }] },
});

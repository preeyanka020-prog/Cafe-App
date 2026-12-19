import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, ActivityIndicator, Animated, Easing, StyleSheet } from 'react-native';
import useReduceMotion from '../hooks/useReduceMotion';
import Pop from './Pop';
import PressScale from './PressScale';
import isToday from '../utils/isToday';
import { useCafe } from '../state/CafeContext';
import { color, font, radius, space } from '../theme/tokens';

const LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

// Five tappable stars (or read-only when `value` is locked)
export function Stars({ value, onChange, size = 36, readOnly }) {
  return (
    <View style={s.stars} accessibilityRole={readOnly ? 'image' : 'radiogroup'} accessibilityLabel={readOnly ? `Rated ${value} out of 5` : 'Rating'}>
      {[1, 2, 3, 4, 5].map((n) => (
        readOnly ? (
          <Text key={n} style={[s.star, { fontSize: size, lineHeight: size + 6, color: n <= value ? STAR_ON : STAR_OFF }]}>★</Text>
        ) : (
          <PressScale shrink={0.8} key={n} onPress={() => onChange(n === value ? 0 : n)} hitSlop={4} accessibilityRole="radio" accessibilityState={{ checked: n === value }}
            accessibilityLabel={`${n} star${n > 1 ? 's' : ''}, ${LABELS[n - 1]}`} style={s.starBtn}>
            <Pop trigger={n <= value} from={0.7}><Text style={[s.star, { fontSize: size, lineHeight: size + 6, color: n <= value ? STAR_ON : STAR_OFF }]}>★</Text></Pop>
          </PressScale>
        )
      ))}
    </View>
  );
}
const STAR_ON = '#FFA41B';
const STAR_OFF = '#DDD2CA';

// Thank-you card: fades and settles in (opacity + scale .96 -> 1, 200ms ease-out). Still when Reduce motion is on.
function Thanks({ animate, children }) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(animate && !reduce ? 0 : 1)).current;
  useEffect(() => {
    if (animate && !reduce) Animated.timing(v, { toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [animate, reduce, v]);
  return (
    <Animated.View style={[s.card, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }] }]} accessibilityLiveRegion="polite">
      {children}
    </Animated.View>
  );
}

// "Rate your order" card, shown on a served order. Rating and comment are both optional; one feedback per order.
export default function RateOrder({ order, navigation }) {
  const { submitFeedback } = useCafe();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [state, setState] = useState('idle');   // idle | sending | error
  const fb = order.feedback;
  const wasForm = useRef(false);
  const canSend = (rating > 0 || comment.trim().length > 0) && state !== 'sending';
  const send = async () => {
    setState('sending');
    const r = await submitFeedback(order.no, { rating: rating || null, comment: comment.trim() });
    setState(r === 'ok' ? 'idle' : 'error');
  };
  const askStaff = () => navigation.navigate('StaffChat', { orderNo: order.no });

  if (!fb) wasForm.current = true;   // animate the thank-you only when it replaces the form, not when reopening a rated order
  if (fb) {
    return (
      <Thanks animate={wasForm.current}>
        <Text style={s.title}>Thanks for your feedback!</Text>
        {!!fb.rating && <Stars value={fb.rating} readOnly size={28} />}
        {!!fb.comment && <Text style={s.said}>“{fb.comment}”</Text>}
      </Thanks>
    );
  }
  return (
    <View style={s.card}>
      <Text style={s.title} accessibilityRole="header">Rate your order</Text>
      <Text style={s.q}>How was your order?</Text>
      <Stars value={rating} onChange={setRating} />
      {rating > 0 && <Text style={s.hint}>{LABELS[rating - 1]}</Text>}
      <TextInput value={comment} onChangeText={setComment} maxLength={300} multiline placeholder="Anything you’d like us to know? (Optional)"
        placeholderTextColor={color.text.placeholder} accessibilityLabel="Feedback comment, optional" style={s.input} />
      {state === 'error' && <Text style={s.err} accessibilityLiveRegion="assertive">Couldn’t send your feedback. Please try again.</Text>}
      <PressScale shrink={0.98} onPress={send} disabled={!canSend} accessibilityRole="button" accessibilityState={{ disabled: !canSend }} style={[s.btn, !canSend && s.btnOff]}>
        {state === 'sending' ? <ActivityIndicator color={color.text.default} /> : <Text style={[s.btnText, !canSend && { color: color.text.disabled }]}>Submit feedback</Text>}
      </PressScale>
      {isToday(order.placedAt) && (   // staff can only help while the customer is still on this visit
        <PressScale shrink={0.98} onPress={askStaff} hitSlop={8} accessibilityRole="button" style={s.askRow}>
          <Text style={s.askText}>Something missing or wrong? <Text style={s.askLink}>Ask staff</Text></Text>
        </PressScale>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[16], gap: space[12] },
  title: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  q: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  stars: { flexDirection: 'row', gap: 4 },
  starBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  star: { textAlign: 'center' },
  hint: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.text.default },
  input: { minHeight: 72, textAlignVertical: 'top', borderRadius: radius.lg, borderWidth: 1, borderColor: color.border.default, paddingHorizontal: space[12], paddingVertical: 10, fontFamily: font.jakarta, fontSize: 14, color: color.text.default },
  err: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.text.danger },
  btn: { height: 48, borderRadius: radius.lg, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  btnOff: { backgroundColor: color.action.disabled },
  btnText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.onAction },
  askRow: { minHeight: 32, justifyContent: 'center' },
  askText: { fontFamily: font.jakarta, fontSize: 13, lineHeight: 20, color: color.text.secondary },
  askLink: { fontFamily: font.jakartaBold, color: color.text.default, textDecorationLine: 'underline' },
  said: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
});

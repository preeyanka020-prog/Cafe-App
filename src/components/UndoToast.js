import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useCafe, findItem } from '../state/CafeContext';
import { color, font, radius } from '../theme/tokens';

// "Removed Latte · Undo": shown for 5 s after an item is taken out of the cart (stepper to 0).
export default function UndoToast({ bottom = 24 }) {
  const { removed, undoRemove, dismissRemoved } = useCafe();
  useEffect(() => {
    if (!removed) return undefined;
    const id = setTimeout(dismissRemoved, 5000);
    return () => clearTimeout(id);
  }, [removed, dismissRemoved]);
  if (!removed) return null;
  return (
    <View pointerEvents="box-none" style={[s.wrap, { bottom }]}>
      <View style={s.toast} accessibilityLiveRegion="polite">
        <Text style={s.text} numberOfLines={1}>Removed {findItem(removed.line.itemId)?.name ?? 'item'}</Text>
        <Pressable onPress={undoRemove} hitSlop={12} accessibilityRole="button" accessibilityLabel="Undo remove" style={s.btn}><Text style={s.undo}>Undo</Text></Pressable>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 48, paddingLeft: 20, paddingRight: 8, borderRadius: radius.full, backgroundColor: color.surface.inverse, maxWidth: 360 },
  text: { fontFamily: font.jakarta, fontSize: 14, color: color.text.inverse, flexShrink: 1 },
  btn: { minWidth: 48, height: 40, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  undo: { fontFamily: font.jakartaBold, fontSize: 14, color: '#FFB547' },
});

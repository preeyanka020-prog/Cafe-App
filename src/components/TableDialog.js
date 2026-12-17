import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, Modal, StyleSheet } from 'react-native';
import { useCafe } from '../state/CafeContext';
import { color, font, radius, space } from '../theme/tokens';

// Confirm / change the table number the order is delivered to (printed on the table card).
export default function TableDialog({ visible, onClose }) {
  const { table, setTable } = useCafe();
  const [v, setV] = useState(table);
  useEffect(() => { if (visible) setV(table); }, [visible, table]);
  const ok = /^\d{1,3}$/.test(v.trim());
  const save = () => { if (!ok) return; setTable(v.trim().padStart(2, '0')); onClose(); };
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={s.scrim}>
        <View style={s.dialog} accessibilityViewIsModal>
          <Text style={s.title}>Which table are you at?</Text>
          <Text style={s.body}>Your order is brought to this table. The number is on the card on your table.</Text>
          <TextInput value={v} onChangeText={setV} keyboardType="number-pad" maxLength={3} autoFocus accessibilityLabel="Table number" style={[s.input, !ok && v.length > 0 && s.err]} onSubmitEditing={save} />
          {!ok && v.length > 0 && <Text style={s.errText}>Enter a table number, like 5 or 12.</Text>}
          <Pressable onPress={save} disabled={!ok} accessibilityRole="button" accessibilityState={{ disabled: !ok }} style={[s.btn, !ok && { opacity: 0.4 }]}><Text style={s.btnText}>Save table</Text></Pressable>
          <Pressable onPress={onClose} accessibilityRole="button" style={s.ghost}><Text style={s.ghostText}>Cancel</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}
const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: color.surface.overlay, justifyContent: 'center', padding: space[24] },
  dialog: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[24], gap: space[12] },
  title: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  body: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  input: { height: 52, borderRadius: 12, borderWidth: 1, borderColor: color.border.strong, paddingHorizontal: 16, fontFamily: font.jakartaBold, fontSize: 20, color: color.text.default },
  err: { borderColor: color.text.danger },
  errText: { fontFamily: font.jakarta, fontSize: 12, color: color.text.danger },
  btn: { height: 48, borderRadius: 16, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: font.jakartaBold, fontSize: 16, color: color.text.onAction },
  ghost: { height: 44, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default },
});

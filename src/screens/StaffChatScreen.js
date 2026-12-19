import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icons';
import { StatusBadge } from '../components/OrderBits';
import { useCafe } from '../state/CafeContext';
import { isActive } from '../data/orderStatus';
import { lineName } from '../data/options';
import { REQUEST_TYPES, getConversation, subscribe, sendCustomerMessage, retryMessage, syncConversation } from '../services/staffApi';
import { color, font, radius, space } from '../theme/tokens';

const timeOf = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();

// "Ask staff" chat screen: quick-reply chips to start, then free text both ways. Opened from the amber "?" button.
export default function StaffChatScreen({ navigation, route }) {
  const { table, orders } = useCafe();
  const orderNo = route.params?.orderNo;
  const order = orders.find((o) => o.no === orderNo);
  const hasActiveOrder = !!order || orders.some(isActive);   // opened from an order (even a served one) -> order chips are relevant
  const onClose = () => navigation.goBack();
  const onReceipt = order ? () => navigation.navigate('Receipt', { orderNo: order.no }) : undefined;
  const visible = true;
  const insets = useSafeAreaInsets();
  const [conv, setConv] = useState(getConversation());
  const [text, setText] = useState('');
  const [counter, setCounter] = useState(false);
  const scroll = useRef(null);

  useEffect(() => {
    if (!visible) return undefined;
    setConv(getConversation());
    const un = subscribe(() => setConv(getConversation()));
    syncConversation();
    const t = setInterval(syncConversation, 2500);
    return () => { un(); clearInterval(t); };
  }, [visible]);
  useEffect(() => { const t = setTimeout(() => scroll.current?.scrollToEnd?.({ animated: true }), 50); return () => clearTimeout(t); }, [conv?.messages?.length, counter]);

  const open = !!conv && conv.status !== 'done';
  const msgs = conv?.messages ?? [];
  const sending = msgs.some((m) => m.state === 'sending');
  const orderNum = (open ? conv.orderNo : null) ?? orderNo;
  const chips = ['order_update', 'order_problem', 'payment', 'other'].filter((id) => hasActiveOrder || !['order_update', 'order_problem'].includes(id));
  const send = (type, body) => {
    const v = (body ?? text).trim();
    if (!v || sending) return;
    setText(''); setCounter(false);
    sendCustomerMessage({ table, orderNo, type, text: v });
  };
  const failed = msgs.find((m) => m.state === 'failed');

  return (
    <>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.root}>
        <View style={[s.header, { paddingTop: insets.top + space[16] }]}>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back" style={s.back}><Icon name="chevronLeft" size={28} color={color.text.default} /></Pressable>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.table}>Table {table}</Text>
            <Text style={s.title} accessibilityRole="header">Ask staff</Text>
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close chat" style={s.closeBtn}><Icon name="close" size={24} color={color.icon.inverse} /></Pressable>
        </View>

        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={s.list} keyboardShouldPersistTaps="handled">
          {order && (
            <View style={s.card}>
              <View style={s.cardTop}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.cardName}>Order #{order.no}</Text>
                  <Text style={s.meta12}>Table {order.table} · {new Date(order.placedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}, {new Date(order.placedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
                <StatusBadge status={order.status} />
              </View>
              <Text style={s.cardItems}>{order.lines.map((l) => `${l.qty} × ${lineName(l)}`).join(', ')}</Text>
              {order.status === 'Preparing' && !!order.eta && <Text style={s.cardEta}>Estimated to be served in {order.eta}</Text>}
              <View style={s.cardBottom}>
                <Text style={s.paid}>₹{order.total} <Text style={{ color: color.status.successText }}>paid</Text></Text>
                {!!onReceipt && <Pressable onPress={onReceipt} hitSlop={8} accessibilityRole="link"><Text style={s.cardLink}>View receipt</Text></Pressable>}
              </View>
            </View>
          )}
          {!open && msgs.length === 0 && <Text style={s.ask}>What do you need help with?</Text>}
          {msgs.map((m) => (
            <Bubble key={m.id} from={m.from} text={m.text} at={m.at} state={m.state} />
          ))}
          {failed && !counter && (
            <View style={s.failBox} accessibilityLiveRegion="assertive">
              <Text style={s.failTitle}>Couldn’t send your request.</Text>
              <View style={s.failRow}>
                <Pressable onPress={() => retryMessage(failed.id)} accessibilityRole="button" style={s.tryBtn}><Text style={s.tryText}>Try again</Text></Pressable>
                <Pressable onPress={() => setCounter(true)} accessibilityRole="button" hitSlop={8}><Text style={s.link}>{orderNum != null ? 'Show order number at the counter' : 'Show table number at the counter'}</Text></Pressable>
              </View>
            </View>
          )}
          {counter && (
            <View style={s.counterBox}>
              <Text style={s.sub}>Show this to the staff at the counter</Text>
              <Text style={s.counterTable}>Table {table}</Text>
              {orderNum != null && <Text style={s.counterNo}>Order #{orderNum}</Text>}
            </View>
          )}
          {!open && (
            <View style={s.chips} accessibilityRole="radiogroup">
              {chips.map((id) => (
                <Pressable key={id} onPress={() => send(id, REQUEST_TYPES[id])} disabled={sending} accessibilityRole="button" style={s.chip}>
                  <Text style={s.chipText}>{REQUEST_TYPES[id]}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={[s.inputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TextInput value={text} onChangeText={setText} maxLength={300} multiline placeholder={open ? 'Write a message' : 'Or type what you need'} placeholderTextColor={color.text.placeholder}
            accessibilityLabel="Message to café staff" style={s.input} />
          <Pressable onPress={() => send('other')} disabled={!text.trim() || sending} accessibilityRole="button" accessibilityLabel={sending ? 'Sending' : 'Send message'}
            style={[s.send, (!text.trim() || sending) && s.sendOff]}>
            <Text style={[s.sendText, (!text.trim() || sending) && { color: color.text.disabled }]}>{sending ? '…' : '↑'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

function Bubble({ from, text, at, state }) {
  const me = from === 'customer';
  if (from === 'system') return <Text style={s.system} accessibilityLiveRegion="polite">{text}</Text>;
  return (
    <View style={[s.row, me && { alignItems: 'flex-end' }]}>
      {!me && <View style={s.avatar}><Text style={s.avatarT}>S</Text></View>}
      <View style={[s.bubble, me ? s.me : s.staff, state === 'sending' && { opacity: 0.6 }, state === 'failed' && s.bubbleFail]} accessibilityLiveRegion={me ? undefined : 'polite'}>
        <Text style={s.bubbleText}>{text}</Text>
      </View>
      <Text style={s.meta}>{state === 'sending' ? 'Sending…' : state === 'failed' ? 'Not sent' : at ? timeOf(at) : ''}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface.page },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[12], backgroundColor: color.surface.header, paddingHorizontal: space[16], paddingBottom: space[12] },
  back: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
  table: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  title: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  closeBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.text.default, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[16], gap: space[12] },
  cardTop: { flexDirection: 'row', gap: space[12], alignItems: 'flex-start' },
  cardName: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  meta12: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  cardItems: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  cardEta: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  paid: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  cardLink: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default, textDecorationLine: 'underline' },
  ask: { fontFamily: font.jakarta, fontSize: 16, lineHeight: 24, color: color.text.default, marginTop: space[8] },
  sub: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  list: { padding: space[16], gap: space[12], flexGrow: 1 },
  row: { gap: 2, alignItems: 'flex-start' },
  avatar: { width: 24, height: 24, borderRadius: 12, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  avatarT: { fontFamily: font.jakartaBold, fontSize: 12, color: color.text.onAction },
  bubble: { maxWidth: '82%', borderRadius: radius.xl, paddingHorizontal: space[16], paddingVertical: space[12] },
  staff: { backgroundColor: color.surface.default, borderTopLeftRadius: radius.sm },
  me: { backgroundColor: color.action.primaryEnd, borderTopRightRadius: radius.sm },
  bubbleFail: { borderWidth: 1, borderColor: color.status.danger },
  bubbleText: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  meta: { fontFamily: font.jakarta, fontSize: 11, lineHeight: 16, color: color.text.secondary, paddingHorizontal: 4 },
  system: { alignSelf: 'center', fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16, color: color.status.successText, backgroundColor: color.status.successBg, borderRadius: radius.full, paddingHorizontal: space[12], paddingVertical: 4, overflow: 'hidden' },
  chips: { gap: space[16], alignItems: 'flex-start' },
  chip: { minHeight: 51, justifyContent: 'center', paddingHorizontal: 20, borderRadius: radius.full, borderWidth: 1, borderColor: color.border.strong, backgroundColor: 'transparent' },
  chipText: { fontFamily: font.jakarta, fontSize: 16, lineHeight: 24, color: color.text.default },
  failBox: { alignSelf: 'flex-end', maxWidth: '90%', gap: space[8], padding: space[12], borderRadius: radius.lg, backgroundColor: color.status.dangerBg },
  failTitle: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.danger },
  failRow: { gap: space[8], alignItems: 'flex-start' },
  tryBtn: { height: 40, paddingHorizontal: space[16], borderRadius: radius.md, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  tryText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.onAction },
  link: { fontFamily: font.jakartaBold, fontSize: 13, lineHeight: 20, color: color.text.default, textDecorationLine: 'underline', minHeight: 32 },
  counterBox: { alignItems: 'center', gap: 4, paddingVertical: space[16], borderRadius: radius.lg, backgroundColor: color.surface.muted },
  counterTable: { fontFamily: font.jakartaBold, fontSize: 18, lineHeight: 26, color: color.text.default },
  counterNo: { fontFamily: font.anekBold, fontSize: 40, lineHeight: 48, color: color.text.default },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: space[8], paddingHorizontal: space[16], paddingTop: space[12], backgroundColor: color.surface.default, borderTopWidth: 1, borderTopColor: color.border.subtle },
  input: { flex: 1, minHeight: 44, maxHeight: 110, borderRadius: radius.xl, borderWidth: 1, borderColor: color.border.default, paddingHorizontal: space[16], paddingVertical: 10, fontFamily: font.jakarta, fontSize: 14, color: color.text.default },
  send: { height: 44, width: 44, borderRadius: 22, backgroundColor: color.action.primaryEnd, alignItems: 'center', justifyContent: 'center' },
  sendOff: { backgroundColor: color.action.disabled },
  sendText: { fontFamily: font.jakartaBold, fontSize: 22, lineHeight: 26, color: color.text.onAction },
});

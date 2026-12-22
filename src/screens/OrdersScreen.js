import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Reveal from '../components/Reveal';
import PressScale from '../components/PressScale';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import Icon from '../components/Icons';
import TabBar, { useTabBarSpace, useTabBarCollapse } from '../components/TabBar';
import { lineName } from '../data/options';
import { useCafe } from '../state/CafeContext';
import { isActive, isCancelled, refundLabel } from '../data/orderStatus';
import { HelpButton, StatusBadge } from '../components/OrderBits';
import { color, space, radius, shadow, font } from '../theme/tokens';

const fmt = (t) => `${new Date(t).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}, ${new Date(t).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;

// Order tab (Figma "Order screen"): Current (cart + active orders) and History (served orders).
// Orders → Order #N (Track order) → View receipt; each card also has a direct "View receipt".
export default function OrdersScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const tabSpace = useTabBarSpace();
  const tb = useTabBarCollapse();
  const { orders, count, total, table } = useCafe();
  const [tab, setTab] = useState('active');
  const active = orders.filter(isActive).slice().reverse();
  const completed = orders.filter((o) => o.sample || o.status === 'Served').slice().reverse();
  const cancelled = orders.filter(isCancelled).slice().reverse();
  const lists = { active, completed, cancelled };
  const shown = lists[tab];
  const emptyMsg = { active: 'No active orders. Pick something from the menu.', completed: 'No completed orders yet.', cancelled: 'No cancelled orders.' }[tab];

  const orderCard = (o) => (
    <Pressable key={o.no} onPress={() => navigation.navigate('TrackOrder', { orderNo: o.no })} accessibilityRole="button"
      accessibilityLabel={`Order ${o.no}, ${o.status}, ${o.total} rupees. Opens order details`} style={[s.card, shadow.sm]}>
      <View style={s.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>Order #{o.no}</Text>
          <Text style={s.sum}>Table {o.table} · {fmt(o.placedAt)}</Text>
        </View>
        <StatusBadge status={o.status} />
      </View>
      <Text style={s.items} numberOfLines={2}>{o.lines.map((l) => `${l.qty} × ${lineName(l)}`).join(', ')}</Text>
      {isCancelled(o) && <Text style={s.sum}>{refundLabel(o)}</Text>}
      {o.status === 'Served' && (
        <Pressable onPress={() => navigation.navigate('TrackOrder', { orderNo: o.no })} hitSlop={8} accessibilityRole="button" accessibilityLabel={o.feedback ? 'Feedback sent. View' : `Rate order ${o.no}`}>
          <Text style={s.rate}>{o.feedback ? `${o.feedback.rating ? '★'.repeat(o.feedback.rating) + ' · ' : ''}Thanks for your feedback` : 'Rate your order'}</Text>
        </Pressable>
      )}
      <View style={s.cardBottom}>
        <Text style={s.price}>₹{o.total} paid</Text>
        <Pressable onPress={() => navigation.navigate('Receipt', { orderNo: o.no })} hitSlop={8} accessibilityRole="button" accessibilityLabel={`View receipt for order ${o.no}`}>
          <Text style={s.link}>View receipt</Text>
        </Pressable>
      </View>
    </Pressable>
  );

  return (
    <View style={s.root}>
      <ScreenHeader table={table} title="My orders" onBack={() => navigation.goBack()} right={<HelpButton navigation={navigation} />} />

      <View style={s.tabs} accessibilityRole="tablist">
        {[['active', 'Active'], ['completed', 'Completed'], ['cancelled', 'Cancelled']].map(([k, l]) => (
          <PressScale shrink={0.96} key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} style={[s.tabBtn, tab === k && s.tabOn]}>
            <Text style={[s.tabText, tab === k && s.tabTextOn]}>{l}</Text>
          </PressScale>
        ))}
      </View>
      <ScrollView onScroll={tb.onScroll} scrollEventThrottle={16} contentContainerStyle={[s.list, { paddingBottom: tabSpace + space[16] }]} showsVerticalScrollIndicator={false}>
        {shown.map((o, i) => {
          const day = dayLabel(o.placedAt);
          const head = i === 0 || dayLabel(shown[i - 1].placedAt) !== day;
          return <React.Fragment key={o.no}>{head && <Text style={s.day} accessibilityRole="header">{day}</Text>}<Reveal index={i}>{orderCard(o)}</Reveal></React.Fragment>;
        })}
        {shown.length === 0 && tab === 'active' && (
          <Reveal y={8}>
            <View style={s.emptyBox} accessibilityLiveRegion="polite">
              <View style={s.emptyArt}>
                <Svg width={44} height={44} viewBox="0 0 24 24" accessibilityElementsHidden>
                  <Path d="M5 8h14l-1 12H6L5 8Z" fill="none" stroke={color.text.default} strokeWidth={1.6} strokeLinejoin="round" />
                  <Path d="M9 8V7a3 3 0 0 1 6 0v1" fill="none" stroke={color.text.default} strokeWidth={1.6} strokeLinecap="round" />
                </Svg>
              </View>
              <Text style={s.emptyTitle}>No food delivery order yet</Text>
              <Text style={s.empty}>When you place an order, you can follow it here.</Text>
              <PressScale onPress={() => navigation.navigate('Menu')} accessibilityRole="button" style={s.browseBtn}><Text style={s.browseText}>Browse menu</Text></PressScale>
            </View>
          </Reveal>
        )}
        {shown.length === 0 && tab !== 'active' && <Text style={[s.empty, { paddingTop: space[32] }]}>{emptyMsg}</Text>}
      </ScrollView>
      <TabBar navigation={navigation} current="Orders" collapsed={tb.collapsed} onExpand={tb.expand} />
    </View>
  );
}

const dayLabel = (t) => {
  const d = new Date(t), n = new Date();
  const k = (x) => x.getFullYear() * 400 + x.getMonth() * 32 + x.getDate();
  const y = new Date(); y.setDate(n.getDate() - 1);
  return k(d) === k(n) ? 'Today' : k(d) === k(y) ? 'Yesterday' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const s = StyleSheet.create({
  day: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary, marginTop: 4 },
  root: { flex: 1, backgroundColor: color.surface.menuBg },
  header: { backgroundColor: color.surface.pageTint, paddingHorizontal: space[16], paddingBottom: space[12] },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  back: { width: 28, height: 40, alignItems: 'center', justifyContent: 'center', marginLeft: -4 },
  table: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary },
  title: { fontFamily: font.anekSemi, fontSize: 32, lineHeight: 50, color: color.text.default },
  tabs: { flexDirection: 'row', gap: 10, paddingHorizontal: space[16], paddingTop: 23, paddingBottom: 6 },
  tabBtn: { flex: 1, height: 42, borderRadius: 8, backgroundColor: color.surface.default, borderWidth: 1, borderColor: color.border.subtle, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: color.surface.inverse, borderColor: color.surface.inverse },
  tabText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.secondary },
  tabTextOn: { color: color.surface.default },
  _seg: { flexDirection: 'row', marginTop: space[8], backgroundColor: color.surface.default, borderRadius: radius.full, padding: 4 },
  segBtn: { flex: 1, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: color.action.primaryEnd },
  segText: { fontFamily: font.jakartaMedium, fontSize: 14, color: color.text.secondary },
  segTextOn: { fontFamily: font.jakartaBold, color: color.text.default },
  list: { padding: space[16], gap: space[12] },
  section: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.secondary, marginTop: space[4] },
  emptyBox: { alignItems: 'center', gap: space[8], paddingTop: space[48], paddingHorizontal: space[24] },
  emptyArt: { width: 96, height: 96, borderRadius: 48, backgroundColor: color.surface.tabPill, alignItems: 'center', justifyContent: 'center', marginBottom: space[8] },
  emptyTitle: { fontFamily: font.jakartaBold, fontSize: 18, lineHeight: 26, color: color.text.default, textAlign: 'center' },
  empty: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary, textAlign: 'center' },
  browseBtn: { marginTop: space[16], height: 44, paddingHorizontal: space[24], borderRadius: radius.full, backgroundColor: color.action.gradientStart, alignItems: 'center', justifyContent: 'center' },
  browseText: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default },
  card: { backgroundColor: color.surface.default, borderRadius: radius.xl, padding: space[16], gap: space[8] },
  cardTop: { flexDirection: 'row', gap: space[12], alignItems: 'flex-start' },
  name: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  sum: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.secondary },
  items: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16, color: color.text.default },
  cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontFamily: font.jakarta, fontSize: 14, color: color.text.secondary },
  rate: { fontFamily: font.jakartaBold, fontSize: 14, lineHeight: 20, color: color.text.default, textDecorationLine: 'underline' },
  link: { fontFamily: font.jakartaBold, fontSize: 14, color: color.text.default, textDecorationLine: 'underline' },
  chip: { paddingHorizontal: 12, height: 28, borderRadius: radius.full, backgroundColor: color.status.warningBg, justifyContent: 'center' },
  chipCancel: { backgroundColor: color.status.dangerBg },
  refundChip: { alignSelf: 'flex-start', paddingHorizontal: 12, height: 28, borderRadius: radius.full, backgroundColor: color.status.warningBg, justifyContent: 'center' },
  chipDone: { backgroundColor: color.status.successBg },
  chipText: { fontFamily: font.jakartaBold, fontSize: 12, color: color.text.default },
});

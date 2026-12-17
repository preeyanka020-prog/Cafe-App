import React from 'react';
import { View, Text, Pressable, Animated, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { StackActions } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import usePressFx from '../hooks/usePressFx';
import { useCafe } from '../state/CafeContext';
import { color, font } from '../theme/tokens';

// Bottom tab bar (Figma 289:199): white full-width band, blush pill with Menu · Order; the selected tab is a dark pill.
// Selected tab = orange accent inside the icon + bold label (never colour alone). Shown only on the three top-level screens;
// task screens (item detail, options sheet, checkout, confirmation) hide it so the customer stays focused.
export const TAB_BAR_HEIGHT = 89; // Figma 289:199: full-width white band (89) with a centred blush pill (8 padding + 34 tab)
const BAND_PAD = 20;
export const useTabBarSpace = () => 50 + BAND_PAD + Math.max(useSafeAreaInsets().bottom, BAND_PAD) + 8; // room to leave under scrolling content

// Scroll-aware collapse: scrolling down shrinks the bar to one filled circle (current tab's icon) on the left;
// scrolling back up, reaching the top, or tapping the circle brings the full bar back.
// The bar stays fixed while the page scrolls (it no longer collapses); same shape kept so screens can still pass onScroll/expand.
const NO_OP = () => {};
export function useTabBarCollapse() {
  return { collapsed: false, onScroll: NO_OP, expand: NO_OP };
}

const INK = color.text.default;
const ACCENT = color.action.gradientStart; // #FF9F1C

// Icons = the supplied Frame_15 (Home), Frame_93 (Menu), Frame_94 (Order) SVGs, 49×47 viewBox, 1.75 strokes.
// Selected: the "smile" strokes (Home, Order) and two of the four Menu rings turn orange.
const HOME = 'M10 20.6244L22.903 10.4385C23.263 10.1545 23.7081 10 24.1667 10C24.6252 10 25.0704 10.1545 25.4303 10.4385L30.5417 14.4732V12.1244C30.5417 11.7486 30.6909 11.3883 30.9566 11.1226C31.2223 10.8569 31.5826 10.7077 31.9583 10.7077H33.375C33.7507 10.7077 34.1111 10.8569 34.3767 11.1226C34.6424 11.3883 34.7917 11.7486 34.7917 12.1244V17.8279L38.3333 20.6244M35.5 22.7494V28.416C35.5 32.4224 35.5 34.4269 34.2547 35.6708C33.0109 36.916 31.0063 36.916 27 36.916H21.3333C17.327 36.916 15.3224 36.916 14.0786 35.6708C12.8333 34.4269 12.8333 32.4224 12.8333 28.416V22.7494';
const HOME_SMILE = 'M28.418 28.416C27.2846 29.2972 25.7971 29.8327 24.168 29.8327C22.5388 29.8327 21.0513 29.2972 19.918 28.416';
const BAG = 'M10.4727 24.5994C10.9831 20.2215 11.7298 16.9388 12.4225 14.6069C12.9898 12.6935 13.2742 11.7369 14.4379 10.8692C15.6017 10.0015 16.7916 10 19.1716 10H27.0787C29.4587 10 30.6487 10 31.8125 10.8692C32.9762 11.7369 33.2606 12.6935 33.8279 14.6069C34.5206 16.9388 35.2673 20.2215 35.7792 24.5994C36.3814 29.7604 36.6819 32.3402 34.9421 34.2944C33.2008 36.25 30.3819 36.25 24.741 36.25H21.5094C15.8685 36.25 13.0496 36.25 11.3083 34.2958C9.56707 32.3417 9.8704 29.7604 10.4727 24.5994Z';
const BAG_SMILE = 'M18.7502 15.8334C18.7502 16.9937 19.2112 18.1065 20.0317 18.927C20.8521 19.7474 21.9649 20.2084 23.1252 20.2084C24.2856 20.2084 25.3984 19.7474 26.2188 18.927C27.0393 18.1065 27.5002 16.9937 27.5002 15.8334';
// menu: four rings (the supplied shape strokes 3.4 inside a mask = 1.7 visible), centres/radius read from the file
const RINGS = [[16.125, 16.125], [32.05, 16.125], [16.125, 30.875], [32.05, 30.875]];

// Icon strokes are the supplied Frame_93 (Menu) / Frame_94 (Order) shapes, cropped to their content and drawn at 20px.
// Selected tab sits on a dark pill, so its strokes turn light and the accent parts stay orange.
function Icon({ name, on, size = 19 }) {
  const fg = on ? color.surface.page : INK;
  const p = { strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="8 8 32 32">
      {name === 'home' && (<><Path {...p} stroke={fg} d={HOME} /><Path {...p} stroke={ACCENT} d={HOME_SMILE} /></>)}
      {name === 'order' && (<><Path {...p} stroke={fg} d={BAG} /><Path {...p} stroke={ACCENT} d={BAG_SMILE} /></>)}
      {name === 'menu' && RINGS.map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={5.275} strokeWidth={1.7} stroke={on && (i === 1 || i === 2) ? ACCENT : fg} fill={on && (i === 1 || i === 2) ? ACCENT : 'none'} />
      ))}
    </Svg>
  );
}

function Tab({ id, label, active, badge, onPress }) {
  const fx = usePressFx({ shrink: 0.94, size: 90, peak: 0.12, tint: color.action.primaryEnd });
  return (
    <Pressable {...fx.handlers} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: active }}
      accessibilityLabel={badge ? `${label}, ${badge} items in cart` : label} style={s.tab}>
      <Animated.View style={[s.tabIn, active && s.tabInOn, { transform: [{ scale: fx.scale }] }]}>
        <Animated.View pointerEvents="none" style={fx.rippleStyle} />
        <View>
          <Icon name={id} on={active} />
          {badge > 0 && <View style={s.badge}><Text style={s.badgeText}>{badge > 9 ? '9+' : badge}</Text></View>}
        </View>
        <Text style={[s.label, active && s.labelOn]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

// Switching tabs never stacks screens: Home = back to root, Menu/Order = go back to it if already open, else open it
// (replacing the other tab so Back always leads somewhere sensible).
export function goTab(navigation, current, target) {
  if (current === target) return;
  if (target === 'Menu') target = 'Home'; // the Menu tab is the home screen (the full menu opens from a category)
  if (target === 'Home') return navigation.popToTop();
  const open = navigation.getState().routes.map((r) => r.name);
  if (open.includes(target)) return navigation.dispatch(StackActions.popTo(target));
  if (current === 'Home') return navigation.navigate(target);
  return navigation.dispatch(StackActions.replace(target));
}

export default function TabBar({ navigation, current }) {
  const insets = useSafeAreaInsets();
  const { count } = useCafe();
  const active = { Home: 'menu', Menu: 'menu', Orders: 'order', TrackOrder: 'order' }[current];
  return (
    <View style={[s.band, { paddingBottom: Math.max(insets.bottom, BAND_PAD) }]}>
      <View style={s.bar} accessibilityRole="tablist">
        <Tab id="menu" label="Menu" active={active === 'menu'} onPress={() => goTab(navigation, current, 'Home')} />
        <Tab id="order" label="Order" active={active === 'order'} badge={count} onPress={() => goTab(navigation, current, 'Orders')} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  band: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingTop: BAND_PAD, backgroundColor: color.surface.default },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 22, padding: 8, borderRadius: 50, backgroundColor: color.surface.tabPill },
  tab: { justifyContent: 'center' },
  tabIn: { height: 34, paddingHorizontal: 18, borderRadius: 170, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, overflow: 'hidden' },
  tabInOn: { backgroundColor: color.surface.inverse },
  label: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16, color: color.text.default },
  labelOn: { color: color.text.inverse },
  badge: { position: 'absolute', top: -8, right: -10, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 8, backgroundColor: color.action.gradientStart, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: color.surface.default },
  badgeText: { fontFamily: font.jakartaBold, fontSize: 9, lineHeight: 11, color: color.text.default },
});

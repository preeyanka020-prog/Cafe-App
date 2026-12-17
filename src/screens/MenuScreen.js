import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, Image, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '../components/Icons';
import ScreenHeader from '../components/ScreenHeader';
import LinearGradient from 'react-native-linear-gradient';
import MenuItemCard from '../components/MenuItemCard';
import { CATEGORIES } from '../data/categories';
import { MENU } from '../data/menu';
import { useCafe } from '../state/CafeContext';
import TabBar, { useTabBarSpace, useTabBarCollapse } from '../components/TabBar';
import CartPill from '../components/CartPill';
import UndoToast from '../components/UndoToast';
import { hasOptions } from '../data/options';
import { color, space, radius, type, shadow, font } from '../theme/tokens';

// web only: remove the browser's focus outline; native TextInput has no border
const noOutline = Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : null;

// rail order from the design: Coffee, Chai, Cake, Smoothies
const RAIL_ORDER = ['coffee', 'chai', 'cake', 'smoothie'];
// tab icons exported from Figma 233:2680 (size = Figma px)
const TAB_ICON = {
  coffee: { src: require('../../assets/tabs/menutab_coffee.png'), w: 28, h: 28 },
  chai: { src: require('../../assets/tabs/menutab_chai.png'), w: 28, h: 28 },
  cake: { src: require('../../assets/tabs/menutab_cake.png'), w: 28, h: 28 },
  smoothie: { src: require('../../assets/tabs/menutab_smoothie.png'), w: 28, h: 28 },
};
// words people type that the menu spells differently
const SYNONYMS = { tea: 'chai', 'cold coffee': 'cold brew', iced: 'cold brew', juice: 'smoothie', shake: 'smoothie', dessert: 'cake', sweet: 'cake', muffin: 'cake', brownie: 'cake' };
// whole-word-start match: "tea" finds Chai (via synonym) and "tea" words, but not "st-ea-med"
const matches = (it, t) => { const h = (it.name + ' ' + it.desc).toLowerCase(); return t.includes(' ') ? h.includes(t) : h.split(/[^a-z0-9]+/).some((w) => w.startsWith(t)); };
const RAIL = RAIL_ORDER.map((id) => CATEGORIES.find((c) => c.id === id));

export default function MenuScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const tabSpace = useTabBarSpace();
  const tb = useTabBarCollapse();
  const [active, setActive] = useState(route.params?.category ?? 'coffee');
  const { count, lines, addLine, setQty, table } = useCafe();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const cat = CATEGORIES.find((c) => c.id === active);
  // while a query is typed, search across every category; otherwise show the active category
  const terms = q ? [q, SYNONYMS[q]].filter(Boolean) : [];
  const items = q
    ? CATEGORIES.flatMap((c) => MENU[c.id] ?? []).filter((it) => terms.some((t) => matches(it, t)))
    : MENU[active] ?? [];
  // opened from the Home search bar with a typed word
  useEffect(() => { const w = route.params?.query; if (w) { setSearching(true); setQuery(w); } }, [route.params?.query]);
  const closeSearch = () => { setSearching(false); setQuery(''); };
  // every card opens the detail sheet (it stays over this list, so scroll position is kept)
  // card / photo -> dedicated detail screen; Add on a drink with choices -> options sheet over the menu; plain items add straight away
  const openDetail = (it) => navigation.navigate('ItemDetail', { itemId: it.id });
  const linesOf = (it) => lines.filter((l) => l.itemId === it.id);
  const qtyOf = (it) => linesOf(it).reduce((n, l) => n + l.qty, 0);
  // first Add on a drink with choices opens the sheet; once added, ＋/－ change the latest line's quantity
  const onAdd = (it) => {
    const ls = linesOf(it);
    if (ls.length) return setQty(ls[ls.length - 1].id, ls[ls.length - 1].qty + 1);
    return hasOptions(it) ? navigation.navigate('ItemOptions', { itemId: it.id }) : addLine(it.id, null, 1);
  };
  const onRemove = (it) => { const ls = linesOf(it); if (ls.length) setQty(ls[ls.length - 1].id, ls[ls.length - 1].qty - 1); };

  return (
    <View style={s.flex}>
      <ScreenHeader
        table={table} title="Our Menu" onBack={() => navigation.goBack()} backLabel="Back to home"
        right={
          <Pressable
            onPress={() => (searching ? closeSearch() : setSearching(true))}
            style={[s.search, shadow.sm]} accessibilityRole="button" accessibilityLabel={searching ? 'Close search' : 'Search menu'}>
            <Icon name={searching ? 'close' : 'search'} size={24} color={color.text.default} />
          </Pressable>
        }>
        {searching && (
          <View style={[s.field, shadow.sm]}>
            <Icon name="search" size={20} color={color.text.placeholder} />
            <TextInput
              autoFocus value={query} onChangeText={setQuery} returnKeyType="search"
              placeholder="Search coffee, chai, cake, smoothie" placeholderTextColor={color.text.placeholder}
              style={s.input} accessibilityLabel="Search menu"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search"><Icon name="close" size={20} color={color.text.placeholder} /></Pressable>
            )}
          </View>
        )}
      </ScreenHeader>

      {/* category tabs: icon + label, dark underline on the selected one */}
      <View style={s.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.tabs} accessibilityRole="tablist">
          {RAIL.map((c, i) => {
            const on = !q && c.id === active;
            const ic = TAB_ICON[c.id];
            return (
              <Pressable key={c.id} onPress={() => { setQuery(''); setActive(c.id); }} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={c.title} style={[s.tab, i === 0 && s.tabFirst, on && s.tabOn]}>
                <View style={[s.tabIcon, { width: 28 }]}><Image source={ic.src} resizeMode="contain" style={{ width: ic.w, height: ic.h }} /></View>
                <Text style={[s.tabText, on && s.tabTextOn]}>{c.title}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={s.list} onScroll={tb.onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: tabSpace + space[16] + (count > 0 ? 64 : 0) }} showsVerticalScrollIndicator={false}>
        {searching && !q && (
          <View style={s.sugg} accessibilityLabel="Search suggestions">
            {['Latte', 'Chai', 'Cake', 'Mango'].map((w) => (
              <Pressable key={w} onPress={() => setQuery(w)} accessibilityRole="button" style={s.chip}><Text style={s.chipText}>{w}</Text></Pressable>
            ))}
          </View>
        )}
        {!!q && items.length > 0 && <Text style={s.count} accessibilityLiveRegion="polite">{items.length} {items.length === 1 ? 'result' : 'results'} for “{query.trim()}”</Text>}
        {items.length === 0 ? (
          <View style={s.empty}>
            <Text style={s.emptyTitle}>{q ? `No matches for “${query.trim()}”` : `${cat.title} menu is brewing`}</Text>
            <Text style={s.emptyBody}>{q ? 'Try a different word, like latte, masala or mango.' : `We’re adding our ${cat.title.toLowerCase()} favourites soon.`}</Text>
            <Pressable onPress={() => (q ? setQuery('') : setActive('coffee'))} accessibilityRole="button" style={s.emptyBtn}>
              <Text style={s.emptyBtnText}>{q ? 'Clear search' : 'See coffee'}</Text>
            </Pressable>
          </View>
        ) : items.map((it) => (
          <MenuItemCard key={it.id} item={it} qty={qtyOf(it)} onPress={() => openDetail(it)} onAdd={() => onAdd(it)} onRemove={() => onRemove(it)} versions={linesOf(it).length} onAddVersion={() => navigation.navigate('ItemOptions', { itemId: it.id })} />
        ))}
      </ScrollView>
      <UndoToast bottom={tabSpace + (count > 0 ? 72 : 12)} />
      <CartPill variant="added" bottomOffset={tabSpace} onPress={() => navigation.navigate('Cart')} />
      <TabBar navigation={navigation} current="Menu" collapsed={tb.collapsed} onExpand={tb.expand}  />
    </View>
  );
}
const s = StyleSheet.create({
  sugg: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, backgroundColor: color.surface.muted, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: font.jakartaMedium, fontSize: 14, color: color.text.default },
  count: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.secondary, paddingHorizontal: 16, paddingVertical: 12 },
  flex: { flex: 1, backgroundColor: color.surface.default },
  headerWrap: { paddingLeft: 16, paddingRight: space[16], paddingBottom: space[8] },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[12] },
  back: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
  headText: { flex: 1, gap: 2 },
  table: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24, color: color.text.default },
  title: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32, color: color.text.default },
  field: { marginTop: space[12], height: 44, borderRadius: radius.full, backgroundColor: color.surface.default, flexDirection: 'row', alignItems: 'center', gap: space[8], paddingHorizontal: space[16] },
  input: { flex: 1, fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default, padding: 0, ...noOutline },
  search: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.surface.default, alignItems: 'center', justifyContent: 'center' },
  tabsWrap: { borderBottomWidth: 1, borderBottomColor: '#E9E3DD', marginTop: space[12] },
  tabs: { flexDirection: 'row', paddingLeft: 10, paddingRight: 4 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 50, paddingHorizontal: 9, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabFirst: { paddingLeft: 6 },
  tabIcon: { height: 34, alignItems: 'center', justifyContent: 'center' },
  tabOn: { borderBottomColor: color.text.default },
  tabText: { fontFamily: font.jakarta, fontSize: 14, lineHeight: 20, color: color.text.default },
  tabTextOn: { fontFamily: font.jakarta, color: color.text.default },
  list: { flex: 1, minWidth: 0, backgroundColor: color.surface.default },
  empty: { padding: space[16], gap: space[12], alignItems: 'flex-start' },
  emptyTitle: { ...type.homeSection, fontFamily: font.anekBold, color: color.text.default },
  emptyBody: { ...type.offerCardBody, fontSize: 13, lineHeight: 18, color: color.text.secondary },
  emptyBtn: { height: 40, paddingHorizontal: space[16], borderRadius: radius.md, backgroundColor: color.surface.muted, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.border.subtle },
  emptyBtnText: { ...type.offerCardBtn, fontSize: 13, color: color.text.default },
});

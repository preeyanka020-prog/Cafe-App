import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import CartPill from '../components/CartPill';
import TabBar, { useTabBarSpace, useTabBarCollapse } from '../components/TabBar';
import SearchBar from '../components/SearchBar';
import Reveal from '../components/Reveal';
import OfferBanner, { CHRISTMAS_GREEN } from '../components/OfferBanner';
import OfferCard from '../components/OfferCard';
import CategoryCard from '../components/CategoryCard';
import { OFFERS as OFFER_DATA } from '../data/offers';
import { CATEGORIES } from '../data/categories';
import { useCafe } from '../state/CafeContext';
import { color, type } from '../theme/tokens';

// look of each Best Offers card (copy + rules come from data/offers.js)
const CARD = {
  combo: { art: require('../../assets/combo.png'), artStyle: { right: 7, top: 30, left: undefined, width: 102, height: 51 }, bg: color.surface.page, btnBg: color.surface.inverse, btnText: color.text.inverse },
  chai: { bg: color.status.warningBg, btnBg: color.action.primaryEnd, btnText: color.text.default },
  smoothie: { art: require('../../assets/smoothie.png'), artStyle: { right: 36, top: 12, left: undefined, width: 43, height: 101 }, bg: color.surface.page, btnBg: color.surface.inverse, btnText: color.text.inverse },
  pair: { art: require('../../assets/cake.png'), artStyle: { right: 14, top: 26, left: undefined, width: 70, height: 73 }, bg: color.status.warningBg, btnBg: color.action.primaryEnd, btnText: color.text.default },
};

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { table } = useCafe();
  const tabSpace = useTabBarSpace();
  const tb = useTabBarCollapse();
  // measure the screen itself (not the window) so cards keep the design size inside any container
  const [width, setWidth] = useState(402);
  const cellW = Math.floor((width - 32 - 16) / 2);
  const [query, setQuery] = useState('');
  const list = CATEGORIES.filter((c) => c.title.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <LinearGradient colors={[color.surface.pageTint, color.surface.page]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={s.flex} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <ScrollView onScroll={tb.onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: tabSpace + 16 }}>
        {/* flat header band: title, search, offer row */}
        <View style={[s.header, { paddingTop: insets.top + 2 }]}>
          <Text style={s.table}>Table {table}</Text>
          <Text style={s.title}>What are you craving?</Text>
          <View style={s.search}><SearchBar value={query} onChangeText={setQuery} onSubmit={() => query.trim() && navigation.navigate('Menu', { query: query.trim() })} /></View>
          <View style={s.banner}><OfferBanner onPress={() => navigation.navigate('Offers', { focus: 'xmas' })} /></View>
        </View>

        <View style={s.grid}>
          {list.length === 0 && (
            <View style={{ width: '100%', gap: 8, paddingVertical: 8 }} accessibilityLiveRegion="polite">
              <Text style={s.noMatch}>No category called “{query.trim()}”.</Text>
              <Pressable onPress={() => navigation.navigate('Menu', { query: query.trim() })} accessibilityRole="button" style={s.noMatchBtn}><Text style={s.noMatchBtnText}>Search the menu for it</Text></Pressable>
            </View>
          )}
          {list.map((c, i) => <Reveal key={c.id} index={i} style={{ width: cellW }}><CategoryCard {...c} onPress={() => navigation.navigate('Menu', { category: c.id })} /></Reveal>)}
        </View>

        <Pressable onPress={() => navigation.navigate('Offers')} accessibilityRole="button" accessibilityLabel="Best offers, see all"><Text style={s.section}>Best Offers</Text></Pressable>
        <Text style={s.sectionSub}>Pick one to save on your order</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={316} snapToAlignment="start" decelerationRate="normal" disableIntervalMomentum scrollEventThrottle={16} bounces style={s.offers} contentContainerStyle={s.offersRow}>
          {OFFER_DATA.filter((o) => !o.seasonal).map((o) => <OfferCard key={o.id} {...CARD[o.id]} line1={o.title} line2={o.name} body={o.body} strike={o.strike} cta={o.cta} onPress={() => (o.comboId ? navigation.navigate('ComboBuilder', { comboId: o.comboId }) : navigation.navigate('Offers', { focus: o.id }))} />)}
        </ScrollView>
      </ScrollView>
      <CartPill bottomOffset={tabSpace} onPress={() => navigation.navigate('Cart')} />
      <TabBar navigation={navigation} current="Home" collapsed={tb.collapsed} onExpand={tb.expand} />
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  noMatch: { fontFamily: 'PlusJakartaSans-Regular', fontSize: 14, color: color.text.default },
  noMatchBtn: { alignSelf: 'flex-start', height: 44, paddingHorizontal: 16, borderRadius: 12, backgroundColor: color.surface.default, borderWidth: 1, borderColor: color.border.strong, justifyContent: 'center' },
  noMatchBtnText: { fontFamily: 'PlusJakartaSans-Bold', fontSize: 14, color: color.text.default },
  flex: { flex: 1 },
  header: { backgroundColor: CHRISTMAS_GREEN },
  table: { ...type.homeTable, color: color.surface.default, marginHorizontal: 16 },
  title: { ...type.homeTitle, color: color.surface.default, marginHorizontal: 16, marginTop: 4 },
  search: { marginTop: 12, marginHorizontal: 16 },
  banner: { marginTop: 7 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, marginTop: 16, columnGap: 16, rowGap: 16 },
  section: { ...type.homeSection, color: color.text.default, marginLeft: 16, marginTop: 24 },
  sectionSub: { ...type.homeSectionSub, color: color.text.secondary, marginLeft: 16, marginTop: 4 },
  offers: { marginTop: 12, flexGrow: 0 },
  offersRow: { paddingHorizontal: 16, columnGap: 16 },
});

// Café app design system tokens (Light mode). Structure follows the cafe-app-design-system skill:
// Primitives (raw) -> semantic roles. Components read the semantic roles only (theme.color.action.primary ...).
const P = {
  brown900: '#3A1E0B', brown600: '#665349', brown500: '#8A7F76',
  orange500: '#F36A2B', orange600: '#FF7C34', orange800: '#9A3A0C',
  amber400: '#FEAD43', amber500: '#FF9F1C', amber100: '#FDEBCB',
  red900: '#7F2F2F', red600: '#BA1A1A', red100: '#FFDAD6', red800: '#93000A',
  neutral0: '#FFFFFF', neutral50: '#FBF9F7', neutral100: '#F5F1ED', neutral200: '#E9E3DD', neutral300: '#D6CEC6',
  sand100: '#F0DFD6', peach200: '#FFC9A6', ink700: '#5C534B', ink500: '#7D736A', cream50: '#FFF4ED', gold500: '#F59E0B',
};

export const color = {
  surface: {
    page: P.neutral50, tabPill: '#F0DFD6', pageTint: P.sand100, default: P.neutral0, sunken: P.sand100,
    inverse: P.brown900, overlay: 'rgba(36,25,17,0.45)',
    muted: P.neutral100,        // extra: image placeholder, sold-out card, search chip
    selected: P.cream50,        // extra: selected option fill
    header: '#FFF5F0',          // flat band behind every screen header
    menuBg: '#F6F6F6', rail: '#F8E3E1', // Figma menu screen body + category rail
    railActive: P.neutral300,   // extra: band behind the selected category (menu rail)
  },
  text: {
    default: P.brown900, secondary: P.ink700, disabled: P.brown500, inverse: P.neutral50,
    onAction: P.brown900, onDestructive: P.neutral0, brand: P.orange800, danger: P.red800,
    placeholder: P.ink500,      // extra: input placeholder (4.5:1)
  },
  icon: { default: P.brown900, secondary: P.brown600, disabled: P.brown500, inverse: P.neutral0 },
  action: {
    primary: P.orange500, primaryEnd: P.amber400, primaryHover: P.orange600, primaryPressed: P.amber500, gradientStart: P.amber500,
    destructive: '#9E3C3C', disabled: P.neutral200,
  },
  border: {
    subtle: P.neutral200,       // decorative dividers only (1.28:1)
    default: P.brown500,        // control outlines (3.9:1)
    strong: P.neutral300, focus: P.brown900, danger: P.red600,
    accent: P.peach200,         // extra: soft accent ring on menu cards
  },
  status: {
    danger: P.red600, dangerBg: P.red100, dangerText: P.red800,
    warning: P.amber400, warningBg: P.amber100, success: '#2FBF71', successBg: '#DDF1E7', successText: '#1B6444',
  },
  rating: { star: P.gold500 },
  promo: { solid: '#DD2A34', onSolid: P.neutral0 },
  // component themes (category cards, side rail, menu tiles)
  category: {
    coffee: { homeBg: P.brown900, homeTitle: P.neutral0, homeTagline: P.neutral50, bg: P.red900, border: P.neutral200, title: P.neutral0, tagline: P.neutral50, chipBg: '#9A4A4A', chipIcon: P.neutral50 },
    chai: { homeBg: '#8A4B00', homeTitle: P.neutral0, homeTagline: P.neutral0, bg: P.amber400, railBg: P.amber500, border: P.neutral200, title: P.brown900, tagline: P.brown900, chipBg: '#FFBC5E', chipIcon: '#2A2119' },
    cake: { homeBg: P.brown600, homeTitle: P.neutral0, homeTagline: P.neutral50, bg: P.brown900, border: P.neutral200, title: P.neutral0, tagline: P.neutral50, chipBg: '#63381F', chipIcon: P.neutral50 },
    smoothie: { bg: P.orange800, border: P.neutral200, title: P.neutral50, tagline: P.neutral50, chipBg: '#B5602F', chipIcon: '#2A2119' },
  },
};
// spacing scale 4 / 8 / 12 / 16 / 24 / 32 / 48 (48 provisional)
export const space = { 4: 4, 8: 8, 12: 12, 16: 16, 24: 24, 32: 32, 48: 48 };
// radius scale: sm 4, md 8 (buttons, inputs), lg 12 (options), xl 16 (cards, sheets), full
export const radius = { sm: 4, md: 8, lg: 12, xl: 16, full: 999 };
// sizing
export const size = { touchMin: 48, controlHeight: 48, icon: { s: 16, m: 20, l: 24 }, border: 1, focus: 2 };
export const font = {
  regular: 'Inter-Regular', medium: 'Inter-Medium', semibold: 'Inter-SemiBold', bold: 'Inter-Bold',
  display: 'Anton-Regular', // legacy display face (Menu screen)
  // Home screen faces: Anek Devanagari for headlines/cards, Plus Jakarta Sans for supporting text
  anek: 'AnekDevanagari-Medium', anekSemi: 'AnekDevanagari-SemiBold', anekBold: 'AnekDevanagari-Bold',
  jakarta: 'PlusJakartaSans-Regular', jakartaMedium: 'PlusJakartaSans-Medium', jakartaBold: 'PlusJakartaSans-Bold', jakartaXBold: 'PlusJakartaSans-ExtraBold',
};
export const type = {
  body: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  bodyStrong: { fontFamily: font.semibold, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: font.medium, fontSize: 14, lineHeight: 20 },
  labelLarge: { fontFamily: font.medium, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: font.regular, fontSize: 12, lineHeight: 16 },
  // display styles (Anton)
  displayHero: { fontFamily: font.display, fontSize: 34, lineHeight: 40, letterSpacing: 0.2 },
  displayTitle: { fontFamily: font.display, fontSize: 27, lineHeight: 31 },
  displayTagline: { fontFamily: font.display, fontSize: 18, lineHeight: 22 },
  // Home screen (Anek Devanagari / Plus Jakarta Sans)
  homeTable: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24 },
  homeTitle: { fontFamily: font.anekSemi, fontSize: 32, lineHeight: 40 },
  homeOffer: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32 },
  homeOfferSub: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16 },
  homeCardTitle: { fontFamily: font.anekSemi, fontSize: 24, lineHeight: 32 },
  homeCardTag: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16 },
  homeSection: { fontFamily: font.jakartaBold, fontSize: 20, lineHeight: 28 },
  homeSectionSub: { fontFamily: font.jakartaMedium, fontSize: 12, lineHeight: 16 },
  offerCardTitle: { fontFamily: font.jakartaBold, fontSize: 16, lineHeight: 24 },
  offerCardBody: { fontFamily: font.jakarta, fontSize: 12, lineHeight: 16 },
  offerCardBtn: { fontFamily: font.jakartaBold, fontSize: 12, lineHeight: 16 },
  displayOffer: { fontFamily: font.display, fontSize: 22, lineHeight: 26 },
};
export const shadow = {
  // Elevation/1 Card, /2 Sticky footer, /3 Dialog (shadow colour brown-900)
  sm: { shadowColor: P.brown900, shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  md: { shadowColor: P.brown900, shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 6 },
  lg: { shadowColor: P.brown900, shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 12 },
};

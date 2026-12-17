import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { font } from '../theme/tokens';

// Drawn replica of the iPhone status bar (time, signal, Wi-Fi, battery) for mockups, simulator
// screenshots and the web preview. On a real iPhone the system draws its own, so App.js only
// mounts this when SHOW_MOCK_STATUS_BAR is true.
const INK = '#000000';
export default function IOSStatusBar({ time = '9:41', height = 54 }) {
  return (
    <View pointerEvents="none" style={[s.bar, { height }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={s.side}><Text style={s.time}>{time}</Text></View>
      <View style={s.side}>
        <View style={s.icons}>
          <Svg width={18} height={12} viewBox="0 0 18 12">
            <Path d="M0 8h3v4H0zM5 6h3v6H5zM10 3h3v9h-3zM15 0h3v12h-3z" fill={INK} />
          </Svg>
          <Svg width={17} height={12} viewBox="0 0 17 12">
            <Path d="M8.5 2.4c2.3 0 4.4.9 6 2.4l1-1.1C13.6 1.9 11.2.9 8.5.9S3.4 1.9 1.5 3.7l1 1.1c1.6-1.5 3.7-2.4 6-2.4zm0 3.5c1.4 0 2.6.5 3.6 1.4l1-1.1C11.8 5.1 10.2 4.4 8.5 4.4S5.2 5.1 3.9 6.2l1 1.1c1-.9 2.2-1.4 3.6-1.4zm0 3.5a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z" fill={INK} />
          </Svg>
          <Svg width={28} height={13} viewBox="0 0 28 13">
            <Path d="M4 .5h17.5A3.5 3.5 0 0 1 25 4v5a3.5 3.5 0 0 1-3.5 3.5H4A3.5 3.5 0 0 1 .5 9V4A3.5 3.5 0 0 1 4 .5z" fill="none" stroke={INK} strokeOpacity={0.35} />
            <Path d="M2 4a2 2 0 0 1 2-2h17.5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill={INK} />
            <Path d="M26 4.5v4c.8-.3 1.5-1.2 1.5-2s-.7-1.7-1.5-2z" fill={INK} fillOpacity={0.4} />
          </Svg>
        </View>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14 },
  side: { width: 118, alignItems: 'center', justifyContent: 'center' },
  time: { fontFamily: font.semibold, fontSize: 17, lineHeight: 22, color: INK },
  icons: { flexDirection: 'row', alignItems: 'center', gap: 7 },
});

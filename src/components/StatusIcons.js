import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { color } from '../theme/tokens';

// Duo-tone order-status icons (brown outline + amber fill when reached, grey outline when still to come).
const SHAPES = {
  received: { fill: ['M9 5h22v26l-3.67-2.5L23.67 31 20 28.5 16.33 31l-3.66-2.5L9 31z'], line: ['M9 5h22v26l-3.67-2.5L23.67 31 20 28.5 16.33 31l-3.66-2.5L9 31z', 'M14.5 17.5l4 4 7-8.5'] },
  preparing: { fill: ['M8 14h20v8a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z'], line: ['M8 14h20v8a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z', 'M28 16h2a4 4 0 0 1 0 8h-2', 'M14 6v4M20 4.5V10', 'M7 35h22'] },
  ready: { fill: ['M9 14h22l2 20H7z'], line: ['M9 14h22l2 20H7z', 'M14 14v-3a6 6 0 0 1 12 0v3'] },
  served: { fill: ['M8 28a12 12 0 0 1 24 0z'], line: ['M8 28a12 12 0 0 1 24 0z', 'M20 12v4M17 11h6', 'M5 33h30'] },
};

export default function StatusIcon({ name, on, size = 40 }) {
  const sh = SHAPES[name];
  const stroke = on ? color.icon.default : color.text.disabled;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessibilityElementsHidden importantForAccessibility="no">
      {on && sh.fill.map((d, i) => <Path key={`f${i}`} d={d} fill={color.action.primaryEnd} />)}
      {sh.line.map((d, i) => <Path key={i} d={d} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />)}
    </Svg>
  );
}

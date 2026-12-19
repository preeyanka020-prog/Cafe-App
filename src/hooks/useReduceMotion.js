import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// null until the system answers, then true/false; follows live changes in Settings.
export default function useReduceMotion() {
  const [on, setOn] = useState(null);
  useEffect(() => {
    let alive = true;
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => alive && setOn(!!v));
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setOn(!!v)).catch(() => alive && setOn(false));
    return () => { alive = false; sub?.remove?.(); };
  }, []);
  return on;
}

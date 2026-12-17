import AsyncStorage from '@react-native-async-storage/async-storage';

// Small JSON key-value store: keeps the cart, table and orders if the app is closed or restarted.
export async function load(key) {
  try { const v = await AsyncStorage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; }
}
export function save(key, value) {
  try { AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {}); } catch (e) { /* storage unavailable: keep working in memory */ }
}

import React from 'react';
import { View, Text, TextInput, StatusBar, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import MenuScreen from './src/screens/MenuScreen';
import ItemDetailScreen from './src/screens/ItemDetailScreen';
import ItemOptionsSheet from './src/screens/ItemOptionsSheet';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import ComboScreen from './src/screens/ComboScreen';
import OffersScreen from './src/screens/OffersScreen';
import OrderConfirmationScreen from './src/screens/OrderConfirmationScreen';
import TrackOrderScreen from './src/screens/TrackOrderScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ReceiptScreen from './src/screens/ReceiptScreen';
import StaffChatScreen from './src/screens/StaffChatScreen';
import { CafeProvider } from './src/state/CafeContext';
import IOSStatusBar from './src/components/IOSStatusBar';
import { color } from './src/theme/tokens';

// A real iPhone draws its own status bar; the drawn replica is for web preview / design mockups.
// Set to true to force it on (e.g. for screenshots), keep false on device.
const SHOW_MOCK_STATUS_BAR = Platform.OS === 'web';

// system text size is honoured up to 130 %, so enlarged text still fits the fixed-height controls
try { Text.defaultProps = { ...(Text.defaultProps || {}), maxFontSizeMultiplier: 1.3 }; TextInput.defaultProps = { ...(TextInput.defaultProps || {}), maxFontSizeMultiplier: 1.3 }; } catch (e) { /* ignore */ }

const Stack = createNativeStackNavigator();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: color.surface.page } };

export default function App() {
  return (
    <SafeAreaProvider>
      {/* dark icons on our light screens; translucent so the wash runs under the bar */}
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <CafeProvider initial={globalThis.CAFE_INITIAL /* preview/demo only */}>
      <View style={{ flex: 1 }}>
        <NavigationContainer theme={theme}>
          <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', statusBarStyle: 'dark' }}>
            <Stack.Screen name="Home" component={HomeScreen} options={{ statusBarStyle: 'light' }} />
            <Stack.Screen name="Menu" component={MenuScreen} />
            <Stack.Screen name="Orders" component={OrdersScreen} />
            <Stack.Screen name="Offers" component={OffersScreen} />
            <Stack.Screen name="ComboBuilder" component={ComboScreen} />
            <Stack.Screen name="Receipt" component={ReceiptScreen} />
            <Stack.Screen name="StaffChat" component={StaffChatScreen} />
            <Stack.Screen name="Cart" component={CartScreen} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} />
            {/* after a verified payment: no swipe-back, so the paid order can't be submitted twice */}
            <Stack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} options={{ gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen name="TrackOrder" component={TrackOrderScreen} options={{ gestureEnabled: false, animation: 'fade' }} />
            {/* bottom sheet: transparent modal slides up over the list (the list stays mounted, so its scroll position is kept) */}
            <Stack.Screen name="ItemOptions" component={ItemOptionsSheet} options={{ presentation: 'transparentModal', animation: 'slide_from_bottom', contentStyle: { backgroundColor: 'transparent' } }} />
            {/* dedicated full detail screen (tap a card / photo) */}
            <Stack.Screen name="ItemDetail" component={ItemDetailScreen} options={{ animation: 'slide_from_right' }} />
          </Stack.Navigator>
        </NavigationContainer>
        {SHOW_MOCK_STATUS_BAR && <IOSStatusBar />}
      </View>
      </CafeProvider>
    </SafeAreaProvider>
  );
}

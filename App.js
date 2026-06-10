import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/contexts/AuthContext';
import { RefreshProvider } from './src/contexts/RefreshContext';
import { navigationRef } from './src/navigation/RootNavigation';
import { initDB } from './src/services/db';

function applyGlobalFontDefaults() {
  // Apply once
  if (global.__MEGAWIDE_FONT_DEFAULTS_APPLIED__) return;
  global.__MEGAWIDE_FONT_DEFAULTS_APPLIED__ = true;

  // Use explicit family names for each weight to avoid platform fallback
  const defaultTextStyle = { fontFamily: 'Gotham-Medium', fontWeight: 'normal' };

  // Map common fontWeight values to a loaded Gotham variant.
  // This keeps existing `fontWeight: '700'` styles working without forcing a large refactor.
  const resolveGothamFamilyForWeight = (fontWeight) => {
    if (!fontWeight) return 'Gotham-Medium';

    const weightStr = String(fontWeight);
    if (weightStr === 'bold') return 'Gotham-Bold';
    if (weightStr === 'normal') return 'Gotham-Medium';

    const weightNum = Number.parseInt(weightStr, 10);
    if (Number.isNaN(weightNum)) return 'Gotham-Medium';

    if (weightNum >= 800) return 'Gotham-Black';
    if (weightNum >= 700) return 'Gotham-Bold';
    if (weightNum <= 300) return 'Gotham-Light';
    return 'Gotham-Medium';
  };

  // Patch Text rendering once so any `fontWeight` declarations get the correct Gotham font.
  // (Important: On Android especially, custom fonts + fontWeight can cause fallback.)
  if (!global.__MEGAWIDE_TEXT_RENDER_PATCHED__ && Text?.render) {
    global.__MEGAWIDE_TEXT_RENDER_PATCHED__ = true;
    const originalTextRender = Text.render;

    Text.render = function render(...args) {
      const origin = originalTextRender.call(this, ...args);
      const originStyle = origin?.props?.style;
      const flat = StyleSheet.flatten(originStyle) || {};
      const currentFamily = flat.fontFamily;
      const currentWeight = flat.fontWeight;

      const shouldMapToGotham = !currentFamily || currentFamily === 'Gotham' || currentFamily === 'Gotham-Medium';
      if (!shouldMapToGotham) return origin;

      const mappedFamily = resolveGothamFamilyForWeight(currentWeight);
      return React.cloneElement(origin, {
        style: [originStyle, { fontFamily: mappedFamily, fontWeight: 'normal' }],
      });
    };
  }

  Text.defaultProps = Text.defaultProps || {};
  Text.defaultProps.style = [defaultTextStyle, Text.defaultProps.style];

  TextInput.defaultProps = TextInput.defaultProps || {};
  TextInput.defaultProps.style = [defaultTextStyle, TextInput.defaultProps.style];
}

export default function App() {
  const [fontsLoaded] = useFonts({
    // Base family
    Gotham: require('./assets/fonts/Gotham Fonts Family/gotham-medium.ttf'),
    'Gotham-Medium': require('./assets/fonts/Gotham Fonts Family/gotham-medium.ttf'),

    // Common weights used across the app (many styles set fontWeight: '600'/'700'/'800' etc.)
    'Gotham-Light': require('./assets/fonts/Gotham Fonts Family/gotham-light.ttf'),
    'Gotham-Bold': require('./assets/fonts/Gotham Fonts Family/gotham-bold.ttf'),
    'Gotham-Black': require('./assets/fonts/Gotham Fonts Family/gotham-black.ttf'),
  });

  useEffect(() => {
    // initialize local sqlite database
    initDB();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  // Apply defaults BEFORE rendering the rest of the app.
  // Doing this in `useEffect` is too late for already-mounted text.
  applyGlobalFontDefaults();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <RefreshProvider>
            <NavigationContainer ref={navigationRef}>
              <AppNavigator />
            </NavigationContainer>
          </RefreshProvider>
        </AuthProvider>
        <StatusBar style="auto" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

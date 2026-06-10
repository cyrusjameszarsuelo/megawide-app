import React from 'react';
import { StyleSheet, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScreenWrapper({ children, image }) {
  const src = image ?? require('../../assets/images/white-bg.png');
  return (
    <ImageBackground
      style={styles.bg}
      source={src}
      imageStyle={{ resizeMode: 'cover' }}
      blurRadius={10}
    >
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1 },
});

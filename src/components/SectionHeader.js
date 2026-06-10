import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import colors from '../theme';

export default function SectionHeader({ title, subtitle, size = 'large', style, uppercase = true }) {
  const isLarge = size === 'large';
  return (
    <View style={[styles.wrapper, isLarge ? styles.largeWrapper : styles.smallWrapper, style]}>
      <View style={styles.leftAccent} />
      <View style={[styles.badge, isLarge ? styles.badgeLarge : styles.badgeSmall]}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[styles.title, isLarge ? styles.titleLarge : styles.titleSmall]}
        >
          {uppercase ? String(title).toUpperCase() : title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  leftAccent: { width: 6, height: '100%', backgroundColor: colors.primary, borderTopLeftRadius: 6, borderBottomLeftRadius: 6, marginRight: 0 },
  badge: { backgroundColor: colors.black, paddingHorizontal: 16, paddingVertical: 10, borderTopRightRadius: 8, borderBottomRightRadius: 8, flex: 1 },
  badgeLarge: { paddingVertical: 12 },
  badgeSmall: { paddingVertical: 8 },
  title: { color: colors.white, fontWeight: '700' },
  titleLarge: { fontSize: 16, letterSpacing: 0.6 },
  titleSmall: { fontSize: 14, letterSpacing: 0.4 },
  subtitle: { color: 'rgba(255,255,255,0.85)', marginTop: 6, fontSize: 12 },
});

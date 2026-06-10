import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme';

export default function Avatar({ initials = 'U', size = 36 }) {
  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.text, { fontSize: Math.round(size / 2) }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors['construction-gray'], alignItems: 'center', justifyContent: 'center' },
  text: { color: colors.black, fontWeight: '700' }
});

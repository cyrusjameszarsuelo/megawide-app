import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme';

export default function Title({ title, subtitle }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 12 },
  title: { fontSize: 20, fontWeight: '700', color: colors.black },
  subtitle: { color: colors.darkGray, marginTop: 4 },
});

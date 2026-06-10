import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme';

export default function LoadingError({ message = 'Something went wrong' }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, alignItems: 'center' },
  text: { color: colors.danger || '#c00' },
});

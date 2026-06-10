import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '../theme';

export default function ManageSectionHeader({ icon, title, subtitle }) {
  return (
    <View style={styles.heroCard}>
      <View style={styles.heroIconWrap}>
        <MaterialCommunityIcons name={icon} size={26} color={colors.primary} />
      </View>
      <View style={styles.heroTextWrap}>
        <Text style={styles.heading}>{title}</Text>
        {!!subtitle && <Text style={styles.subheading}>{subtitle}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.98)',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  heroIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(238,49,36,0.08)',
    marginRight: 12,
  },
  heroTextWrap: {
    flex: 1,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
  },
  subheading: {
    fontSize: 13,
    color: 'rgba(0,0,0,0.65)',
    marginTop: 2,
  },
});

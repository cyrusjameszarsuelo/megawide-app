import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme';
import { MaterialIcons } from '@expo/vector-icons';

export default function Card({ title, subtitle, style, color, icon, children }) {
  return (
    <View style={[styles.card, style, { backgroundColor: color ?? colors.white }]}>
      {children ? (
        // Render custom children when provided (allows putting images or complex layouts inside Card)
        <View>{children}</View>
      ) : (
        <View style={styles.row}>
          {icon ? <MaterialIcons name={icon} size={22} color={color ? '#fff' : colors.primary} style={styles.icon} /> : null}
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: color ? colors.white : colors.black }]}>{title}</Text>
            {subtitle ? <Text style={[styles.subtitle, { color: color ? 'rgba(255,255,255,0.95)' : colors.darkGray }]}>{subtitle}</Text> : null}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: colors.radius ?? 28, padding: 14, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: 10 },
  title: { fontSize: 16, fontWeight: '700' },
  subtitle: { marginTop: 6, fontSize: 13 }
});

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../theme';
import Card from './Card';

export default function QuickActions({ navigation }) {
  return (
    <View style={styles.row}>
      <TouchableOpacity style={{ flex: 1, marginRight: 8 }} onPress={() => navigation?.navigate?.('Timesheet')}>
        <Card title="Timesheet" subtitle="Submit hours" color={colors.primary} icon="schedule" />
      </TouchableOpacity>

      <TouchableOpacity style={{ flex: 1, marginLeft: 8 }} onPress={() => navigation?.navigate?.('Directory')}>
        <Card title="Directory" subtitle="Find people" color={colors.secondary} icon="people" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' }
});

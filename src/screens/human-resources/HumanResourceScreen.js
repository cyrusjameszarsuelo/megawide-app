import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, ScrollView, Text } from 'react-native';
import colors from '../../theme';
import FunctionalStructure from './FunctionalStructure';
import OrgStructure from './OrgStructure';
import MyProfile from './MyProfile';
import ScreenWrapper from '../../components/ScreenWrapper';

export default function HumanResourceScreen({ navigation }) {
  const tabs = ['Functional Structure', 'Org Structure', 'My Profile'];
  const [active, setActive] = useState(0);

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/* Simple top tabs — styled differently from bottom navigation */}
        <View style={styles.tabRow}>
          {tabs.map((t, i) => (
            <TouchableOpacity key={t} style={[styles.tab, active === i && styles.tabActive]} onPress={() => setActive(i)}>
              <View style={styles.tabInner}>
                <Text style={[styles.tabText, active === i && styles.tabTextActive]}>{t}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={[styles.content, { flexGrow: 1 }]} showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false}> 
          {active === 0 && <FunctionalStructure />}
          {active === 1 && <OrgStructure />}
          {active === 2 && <MyProfile />}
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  tabRow: { flexDirection: 'row', paddingHorizontal: 12, paddingTop: 12, backgroundColor: 'transparent' },
  tab: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, marginRight: 8 },
  tabActive: { backgroundColor: colors.primary },
  tabInner: {},
  tabText: { color: colors.darkGray },
  tabTextActive: { color: colors.white, fontWeight: '700' },
  content: { padding: 16 }
});

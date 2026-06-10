import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import colors from '../theme';

const CORP_DEPARTMENTS = [
  { id: 'bd',   label: 'BD' },
  { id: 'ccab', label: 'CCAB' },
  { id: 'fin',  label: 'FIN' },
  { id: 'hrd',  label: 'HRD' },
  { id: 'leg',  label: 'LEG' },
  { id: 'oceo', label: 'OCEO' },
];

// TODO: Replace these with actual logo images once icons are provided
const INTRANET_PORTALS = [
  { id: 'ccworld',  label: 'CCWORLD' },
  { id: 'megawide', label: 'MEGAWIDE' },
  { id: 'mwf',      label: 'MWF' },
  { id: 'mak',      label: 'MAK' },
  { id: 'pcs',      label: 'PCS' },
  { id: 'mfdc',     label: 'MFDC' },
];

export default function DrawerContent({ navigation }) {
  const { user, signOut } = useAuth();
  const [corpExpanded, setCorpExpanded] = useState(false);

  return (
    <View style={styles.container}>
      {/* Header row: avatar + close button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.avatarCircle}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate('Main', { screen: 'Home', params: { screen: 'Profile' } });
          }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <MaterialCommunityIcons name="account" size={28} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.closeDrawer()} style={styles.closeBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <MaterialIcons name="close" size={24} color={colors.darkGray} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* HOME */}
        <TouchableOpacity
          style={styles.sectionPill}
          activeOpacity={0.75}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate('Main', { screen: 'Home', params: { screen: 'Dashboard' } });
          }}
        >
          <Text style={styles.sectionPillText}>HOME</Text>
        </TouchableOpacity>

        {/* OUR COMPANY section label */}
        <View style={styles.sectionPill}>
          <Text style={styles.sectionPillText}>OUR COMPANY</Text>
        </View>

        {/* CORPORATE OFFICE – expandable */}
        <TouchableOpacity style={styles.expandablePill} onPress={() => setCorpExpanded((v) => !v)} activeOpacity={0.75}>
          <Text style={styles.expandablePillText}>CORPORATE OFFICE</Text>
          <MaterialIcons
            name={corpExpanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            size={20}
            color={colors.darkGray}
          />
        </TouchableOpacity>

        {corpExpanded && (
          <View style={styles.tileGrid}>
            {CORP_DEPARTMENTS.map((dept) => (
              <TouchableOpacity key={dept.id} style={styles.deptTile} activeOpacity={0.8}>
                <Text style={styles.deptTileText}>{dept.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* MEDIA CENTER section label */}
        <TouchableOpacity style={styles.sectionPill} activeOpacity={0.75}>
          <Text style={styles.sectionPillText}>MEDIA CENTER</Text>
        </TouchableOpacity>

        {/* INTRANET PORTAL */}
        <Text style={styles.intranetTitle}>INTRANET PORTAL</Text>
        <View style={styles.tileGrid}>
          {INTRANET_PORTALS.map((portal) => (
            <TouchableOpacity key={portal.id} style={styles.portalTile} activeOpacity={0.8}>
              {/* Replace the Text below with an <Image> once icons are available */}
              <Text style={styles.portalTileText}>{portal.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>

      {/* Logout – pinned to the bottom of the drawer */}
      <View style={styles.logoutContainer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => signOut()}>
          <MaterialCommunityIcons name="logout" size={20} color="#fff" style={styles.logoutIcon} />
          <Text style={styles.logoutText}>Sign out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.darkGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },

  /* Section pills (OUR COMPANY / MEDIA CENTER) */
  sectionPill: {
    backgroundColor: '#e8e8e8',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  sectionPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.darkGray,
    letterSpacing: 0.5,
  },

  /* Expandable CORPORATE OFFICE pill */
  expandablePill: {
    backgroundColor: '#e8e8e8',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expandablePillText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.darkGray,
    letterSpacing: 0.5,
  },

  /* Shared 3-column tile grid – equal columns, same margin each side */
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    marginBottom: 12,
  },

  /* Department tiles */
  deptTile: {
    width: '30%',
    aspectRatio: 0.75,
    backgroundColor: colors.primary,
    borderRadius: 14,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deptTileText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  /* INTRANET PORTAL */
  intranetTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.darkGray,
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: 10,
  },

  /* Portal tiles – same size/style as dept tiles; swap Text for Image when ready */
  portalTile: {
    width: '30%',
    aspectRatio: 0.75,
    backgroundColor: colors.primary,
    borderRadius: 14,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Logout pinned footer */
  logoutContainer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
  },
  logoutIcon: {
    marginRight: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  portalTileText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    paddingHorizontal: 4,
  },
});


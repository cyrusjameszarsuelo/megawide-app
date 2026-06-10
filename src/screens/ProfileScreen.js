import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import HomeHeader from '../components/HomeHeader';
import { useUserProfile } from './human-resources/profile/useUserProfile';
import { API_URL } from '../config';
import colors from '../theme';

/* ─── Helpers (same logic as HomeScreen) ─── */

function formatEmployeeId(value) {
  const raw = String(value || '').trim();
  if (!raw) return '—';
  const stripped = raw.replace(/^ID\s*#?/i, '');
  return /^\d+$/.test(stripped) ? stripped.padStart(7, '0') : stripped;
}

function buildProfileLocation(profile) {
  const about = profile?.about || {};
  return (
    [about.current_address_city, about.current_address_region].filter(Boolean).join(', ') ||
    'San Juan City, Metro Manila'
  );
}

function normalizeProfile(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const aboutRaw = src.about && typeof src.about === 'object' ? src.about : src;

  const firstName  = aboutRaw.firstname  || aboutRaw.first_name  || src.firstname  || src.first_name  || '';
  const lastName   = aboutRaw.lastname   || aboutRaw.last_name   || src.lastname   || src.last_name   || '';
  const fullName   =
    src.name || src.full_name || src.fullName ||
    aboutRaw.full_name || aboutRaw.fullName ||
    [firstName, lastName].filter(Boolean).join(' ').trim() || '';

  const position   = src.position || src.position_title || src.job_title || aboutRaw.position || aboutRaw.position_title || '';
  const department = src.department || src.department_name || aboutRaw.department || '';

  const rawImagePath =
    src.image || src.profile_picture || src.profilePicture || src.avatarUrl ||
    aboutRaw.image || aboutRaw.profile_picture || aboutRaw.profilePicture || null;

  const baseUrl = String(API_URL || '').replace(/\/+$/, '');
  const profilePicture = (() => {
    if (!rawImagePath || typeof rawImagePath !== 'string') return null;
    const img = rawImagePath.trim();
    if (!img) return null;
    if (/^https?:\/\//i.test(img)) return img;
    return `${baseUrl}/storage/${img.replace(/^\/+/, '')}`;
  })();

  return {
    ...src,
    profile_picture: profilePicture,
    full_name: fullName,
    position,
    department,
    about: {
      ...(src.about || aboutRaw || {}),
      firstname:      src.firstname      ?? aboutRaw.firstname,
      lastname:       src.lastname       ?? aboutRaw.lastname,
      email_address:  src.email          ?? aboutRaw.email_address ?? aboutRaw.email ?? aboutRaw.work_email,
      employee_id:    src.emp_no         ?? aboutRaw.employee_id,
    },
  };
}

/* ─── Profile Card ─── */

export default function ProfileScreen({ navigation }) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { user, email } = useAuth();

  const emailForFetch = useMemo(
    () => user?.email || user?.work_email || user?.email_address || email || null,
    [email, user]
  );

  const baseProfile = useMemo(
    () =>
      normalizeProfile({
        name: user?.name || user?.full_name || emailForFetch || '',
        email: emailForFetch,
        profile_picture: user?.profile_picture || null,
        position:   user?.position   || user?.job_title       || '',
        department: user?.department || user?.department_name || '',
        about: {
          email_address:         emailForFetch,
          phone_number:          user?.phone_number          || '',
          current_address_city:  user?.current_address_city  || '',
          current_address_region: user?.current_address_region || '',
        },
      }),
    [emailForFetch, user]
  );

  const { profile, loading } = useUserProfile({
    email: emailForFetch,
    initialProfile: baseProfile,
    normalizeProfile,
    forceNetworkOnMount: true,
  });

  const p           = profile || baseProfile;
  const name        = p?.full_name || emailForFetch || 'Profile';
  const position    = p?.position   || '';
  const department  = p?.department || '';
  const phone       = p?.about?.phone_number   || '';
  const emailAddr   = p?.about?.email_address  || p?.about?.email || emailForFetch || '';
  const location    = buildProfileLocation(p);
  const employeeId  = p?.about?.employee_id    || p?.employee_id  || '';
  const imageSource = p?.profile_picture
    ? { uri: p.profile_picture }
    : require('../../assets/images/welcome-image.jpg');

  const cardHeight  = Math.min(screenHeight * 0.82, 620);
  const cardWidth   = screenWidth - 32;

  const openMenu = () => {
    let parent = navigation;
    while (parent && typeof parent.toggleDrawer !== 'function') {
      parent = parent.getParent && parent.getParent();
    }
    if (parent && typeof parent.toggleDrawer === 'function') parent.toggleDrawer();
  };

  return (
    <View style={styles.screen}>
      <HomeHeader onMenu={openMenu} showGreeting={false} />
      <View style={styles.cardArea}>
      <View style={[styles.card, { width: cardWidth, height: cardHeight }]}>
        <ImageBackground
          source={imageSource}
          style={styles.photo}
          imageStyle={styles.photoImage}
        >
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator color="#fff" size="large" />
            </View>
          )}

          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.06)', 'rgba(0,0,0,0.72)']}
            locations={[0, 0.38, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Bottom content */}
          <View style={styles.bottomContent}>
            <Text style={styles.name} numberOfLines={2}>{name}</Text>
            {!!position   && <Text style={styles.subtitle}>{position}</Text>}
            {!!department && <Text style={styles.subtitle}>{department}</Text>}

            {/* Contact row */}
            <View style={styles.contactRow}>
              <View style={styles.contactItem}>
                <MaterialCommunityIcons name="phone" size={18} color="#fff" />
                <Text style={styles.contactText} numberOfLines={2}>{phone || '—'}</Text>
              </View>
              <View style={styles.contactItem}>
                <MaterialCommunityIcons name="email-outline" size={18} color="#fff" />
                <Text style={styles.contactText} numberOfLines={2}>{emailAddr || '—'}</Text>
              </View>
              <View style={styles.contactItem}>
                <MaterialCommunityIcons name="map-marker-outline" size={18} color="#fff" />
                <Text style={styles.contactText} numberOfLines={2}>{location}</Text>
              </View>
            </View>

            {/* ID pill */}
            {!!employeeId && (
              <View style={styles.idPill}>
                <Text style={styles.idText}>ID #{formatEmployeeId(employeeId)}</Text>
              </View>
            )}
          </View>
        </ImageBackground>
      </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: '#fff',
  },
  cardArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 10,
  },
  photo: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  photoImage: {
    borderRadius: 28,
    resizeMode: 'cover',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  bottomContent: {
    paddingHorizontal: 20,
    paddingBottom: 22,
  },
  name: {
    fontSize: 26,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.88)',
    marginBottom: 1,
  },
  contactRow: {
    flexDirection: 'row',
    marginTop: 14,
    marginBottom: 14,
  },
  contactItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  contactText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
  },
  idPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  idText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
    letterSpacing: 0.4,
  },
});


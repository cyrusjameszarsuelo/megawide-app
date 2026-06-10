import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../../theme';

export default function HRHome({ navigation }) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.hello}>Hello, KaMegawide</Text>
      <Text style={styles.title}>Welcome to HR Portal</Text>

      <TouchableOpacity activeOpacity={0.9} style={styles.bannerCard} onPress={() => { /* TODO */ }}>
        <ImageBackground
          source={require('../../../assets/images/welcome-image.jpg')}
          style={styles.bannerBg}
          imageStyle={styles.bannerImage}
        >
          <LinearGradient
            colors={['rgba(238,49,36,0.0)', 'rgba(238,49,36,0.55)', 'rgba(238,49,36,0.95)']}
            locations={[0, 0.6, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.bannerGradient}
          />
          <View style={styles.bannerTextWrap}>
            <Text style={styles.bannerText}>Update on the functional{"\n"}structure, now available</Text>
          </View>
        </ImageBackground>
      </TouchableOpacity>
    </ScrollView>
  );
}

function ShortcutCard({ icon, label }) {
  return (
    <View style={styles.shortcutCard}>
      <View style={styles.shortcutIconWrap}>
        <MaterialCommunityIcons name={icon} size={24} color={colors.primary} />
      </View>
      <Text style={styles.shortcutLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  hello: {
    marginTop: 14,
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  title: {
    marginTop: 6,
    color: colors.black,
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '800',
  },
  shortcutRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shortcutCard: {
    width: '31.5%',
    borderRadius: colors.radius ?? 28,
    backgroundColor: 'rgba(255,255,255,0.90)',
    paddingVertical: 14,
    alignItems: 'center',
  },
  shortcutIconWrap: {
    width: 46,
    height: 46,
    borderRadius: colors.radius ?? 28,
    backgroundColor: 'rgba(238,49,36,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutLabel: {
    marginTop: 10,
    fontSize: 10,
    lineHeight: 12,
    color: 'rgba(0,0,0,0.65)',
    fontWeight: '700',
    textAlign: 'center',
  },

  bannerCard: {
    marginTop: 18,
  },
  bannerBg: {
    height: 150,
    borderRadius: colors.radius ?? 28,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  bannerImage: {
    borderRadius: colors.radius ?? 28,
    resizeMode: 'cover',
  },
  bannerGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  bannerTextWrap: {
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  bannerText: {
    color: colors.white,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
    maxWidth: 260,
  },

  footerCard: {
    marginTop: 18,
    borderRadius: colors.radius ?? 28,
    backgroundColor: colors.primary,
    padding: 18,
  },
  footerBrand: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '900',
  },
  footerSmall: {
    marginTop: 10,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '600',
  },
});

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import HomeHeader from '../components/HomeHeader';
import colors from '../theme';

const { width } = Dimensions.get('window');
const H_PADDING = 16;
const SECTION_GAP = 24;
const RADIUS = colors.radius ?? 28;

export default function ManageContentsScreen({ navigation }) {
  const openDrawer = () => {
    let parent = navigation;
    while (parent && typeof parent.toggleDrawer !== 'function') {
      parent = parent.getParent && parent.getParent();
    }
    if (parent && typeof parent.toggleDrawer === 'function') parent.toggleDrawer();
  };

  const modules = [
    {
      key: 'banners',
      title: 'Manage Banners',
      description: 'Create, edit, and remove app banners.',
      icon: 'image-multiple-outline',
      onPress: () => navigation.navigate('BannerManage'),
    },
    {
      key: 'articles',
      title: 'Manage Articles',
      description: 'Publish and organize corporate and project news.',
      icon: 'file-document-edit-outline',
      onPress: () => navigation.navigate('ArticleManage'),
    },
  ];

  return (
    <View style={styles.container}>
      <HomeHeader name="Sandra" onMenu={openDrawer} showGreeting={false} />

      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.heroWrapper} activeOpacity={0.9}>
          <ImageBackground
            source={require('../../assets/images/welcome-image.jpg')}
            style={styles.heroBg}
            imageStyle={styles.heroBgImage}
          >
            <LinearGradient
              colors={['rgba(238,49,36,0.0)', 'rgba(238,49,36,0.35)', 'rgba(238,49,36,1)']}
              locations={[0.08, 0.4, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.heroGradient}
            >
              <Text style={styles.heroTitle}>Manage Contents</Text>
              <Text style={styles.heroSubtitle}>
                Configure what employees see in the app, starting with banners.
              </Text>
            </LinearGradient>
          </ImageBackground>
        </TouchableOpacity>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Content modules</Text>
        </View>

        <View style={styles.modulesGrid}>
          {modules.map((mod) => (
            <TouchableOpacity
              key={mod.key}
              style={styles.moduleCard}
              activeOpacity={0.9}
              onPress={mod.onPress}
            >
              <View style={styles.moduleIconWrap}>
                <MaterialCommunityIcons name={mod.icon} size={28} color={colors.primary} />
              </View>
              <View style={styles.moduleInfo}>
                <Text style={styles.moduleTitle}>{mod.title}</Text>
                <Text style={styles.moduleDescription} numberOfLines={2}>
                  {mod.description}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={22}
                color={'rgba(0,0,0,0.35)'}
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 28,
    paddingHorizontal: H_PADDING,
  },
  heroWrapper: {
    paddingTop: SECTION_GAP,
  },
  heroBg: {
    width: '100%',
    height: Math.min(320, Math.max(220, width * 0.6)),
    borderRadius: RADIUS,
    overflow: 'hidden',
  },
  heroBgImage: {
    borderRadius: RADIUS,
  },
  heroGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
  },
  modulesGrid: {
    marginBottom: 16,
  },
  moduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.98)',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  moduleIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(238,49,36,0.08)',
    marginRight: 12,
  },
  moduleInfo: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 2,
  },
  moduleDescription: {
    fontSize: 13,
    color: 'rgba(0,0,0,0.6)',
  },
});

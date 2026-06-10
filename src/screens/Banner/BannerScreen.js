import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { API_URL } from '../../config';

function resolveBannerImageUrl(rawUrl) {
  if (!rawUrl) return null;
  try {
    const api = new URL(API_URL);
    const u = new URL(rawUrl, API_URL);

    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
      u.hostname = api.hostname;
      u.port = api.port;
      u.protocol = api.protocol;
    }

    return u.toString();
  } catch (e) {
    return rawUrl;
  }
}

export default function BannerScreen() {
  const { user } = useAuth();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchBanners() {
      try {
        const response = await fetch(`${API_URL.replace(/\/$/, '')}/api/banners`);
        if (!response.ok) {
          throw new Error('Failed to load banners');
        }
        const data = await response.json();
        // Expecting Laravel API Resource collection structure
        const items = Array.isArray(data.data) ? data.data : [];
        const withResolvedUrls = items.map((b) => ({
          ...b,
          image_url: resolveBannerImageUrl(b.image_url),
        }));
        if (isMounted) {
          setBanners(withResolvedUrls);
          setLoading(false);
        }
      } catch (e) {
        if (isMounted) {
          setError(e.message || 'Unexpected error');
          setLoading(false);
        }
      }
    }

    fetchBanners();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const firstBanner = banners[0] || null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.welcomeText}>Welcome{user?.name ? `, ${user.name}` : ''}</Text>
      {firstBanner ? (
        <View style={styles.bannerCard}>
          <Text style={styles.bannerTitle}>{firstBanner.title}</Text>
          <Text style={styles.bannerDescription}>{firstBanner.description}</Text>
          {!!firstBanner.image_url && (
            <Image
              source={{ uri: firstBanner.image_url }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          )}
        </View>
      ) : (
        <Text style={styles.noBannerText}>No active banners at the moment.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  bannerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  bannerDescription: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 12,
  },
  bannerImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
  },
  noBannerText: {
    fontSize: 14,
    color: '#6b7280',
  },
  errorText: {
    fontSize: 14,
    color: 'red',
  },
});

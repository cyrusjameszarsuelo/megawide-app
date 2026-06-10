import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import api, { postForm } from '../../services/api';
import colors from '../../theme';
import BannerForm from '../../components/BannerForm';
import ManageSectionHeader from '../../components/ManageSectionHeader';
import * as ImagePicker from 'expo-image-picker';

export default function BannerManageScreen() {
  const { user } = useAuth();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);

  async function loadBanners() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/admin/banners');
      const items = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setBanners(items);
    } catch (e) {
      setError(e?.message || 'Failed to load banners');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBanners();
  }, []);

  function resetForm() {
    setTitle('');
    setDescription('');
    setImageUrl('');
    setIsActive(true);
    setEditingBanner(null);
  }

  async function handleSubmit() {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Validation', 'Title and description are required.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      image_url: imageUrl.trim() || null,
      is_active: !!isActive,
    };

    try {
      if (editingBanner) {
        const updated = await api.put(`/api/admin/banners/${editingBanner.id}`, payload);
        const updatedData = updated?.data || updated;
        setBanners((prev) => prev.map((b) => (b.id === updatedData.id ? updatedData : b)));
      } else {
        const created = await api.post('/api/admin/banners', payload);
        const createdData = created?.data || created;
        setBanners((prev) => [createdData, ...prev]);
      }
      resetForm();
    } catch (e) {
      setError(e?.message || 'Failed to save banner');
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(banner) {
    setEditingBanner(banner);
    setTitle(banner.title || '');
    setDescription(banner.description || '');
    setImageUrl(banner.image_url || '');
    setIsActive(!!banner.is_active);
  }

  function confirmDelete(banner) {
    Alert.alert('Delete Banner', `Are you sure you want to delete "${banner.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => handleDelete(banner) },
    ]);
  }

  async function handleDelete(banner) {
    try {
      await api.del(`/api/admin/banners/${banner.id}`);
      setBanners((prev) => prev.filter((b) => b.id !== banner.id));
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to delete banner');
    }
  }

  async function pickImageFromLibrary() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'We need access to your photos to pick an image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return;

    await uploadPickedImage(result.assets[0]);
  }

  async function takePhotoWithCamera() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'We need access to your camera to take a photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.length) return;

    await uploadPickedImage(result.assets[0]);
  }

  async function uploadPickedImage(asset) {
    try {
      setSubmitting(true);
      const uri = asset.uri;
      const fileName = asset.fileName || 'banner.jpg';
      const mimeType = asset.type === 'video' ? 'video/mp4' : 'image/jpeg';

      const formData = new FormData();
      formData.append('image', {
        uri,
        name: fileName,
        type: mimeType,
      });

      const res = await postForm('/api/admin/banners/upload-image', formData);
      if (res?.url) {
        setImageUrl(res.url);
      }
    } catch (e) {
      Alert.alert('Upload failed', e?.message || 'Failed to upload image');
    } finally {
      setSubmitting(false);
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>You do not have permission to manage banners.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ManageSectionHeader
        icon="image-multiple-outline"
        title="Manage Banners"
        subtitle="Create and update banners that appear on the app home screens."
      />

      <BannerForm
        title={title}
        description={description}
        imageUrl={imageUrl}
        isActive={isActive}
        submitting={submitting}
        editing={!!editingBanner}
        onChangeTitle={setTitle}
        onChangeDescription={setDescription}
        onChangeImageUrl={setImageUrl}
        onChangeIsActive={setIsActive}
        onPickImage={pickImageFromLibrary}
        onTakePhoto={takePhotoWithCamera}
        onSubmit={handleSubmit}
        onCancel={resetForm}
      />

      <View style={styles.listHeaderRow}>
        <Text style={styles.listTitle}>Existing banners</Text>
        <TouchableOpacity onPress={loadBanners} disabled={loading}>
          <Text style={styles.refreshText}>{loading ? 'Refreshing...' : 'Refresh'}</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {loading && banners.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={banners}
          keyExtractor={(item) => String(item.id)}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemDescription} numberOfLines={2}>
                  {item.description}
                </Text>
                <Text style={[styles.badge, item.is_active ? styles.badgeActive : styles.badgeInactive]}>
                  {item.is_active ? 'Active' : 'Inactive'}
                </Text>
              </View>
              <View style={styles.itemActions}>
                <TouchableOpacity style={[styles.smallButton, styles.editButton]} onPress={() => startEdit(item)}>
                  <Text style={styles.smallButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallButton, styles.deleteButton]}
                  onPress={() => confirmDelete(item)}
                >
                  <Text style={styles.smallButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={!loading ? <Text style={styles.emptyText}>No banners created yet.</Text> : null}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: 'transparent',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  refreshText: {
    fontSize: 13,
    color: colors.primary,
  },
  errorText: {
    color: 'red',
    fontSize: 13,
    marginBottom: 8,
    textAlign: 'center',
  },
  itemCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.98)',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 13,
    color: '#4b5563',
    marginBottom: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '600',
  },
  badgeActive: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  badgeInactive: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
  },
  itemActions: {
    justifyContent: 'space-between',
    marginLeft: 10,
  },
  smallButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  smallButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  editButton: {
    backgroundColor: '#0ea5e9',
    marginBottom: 4,
  },
  deleteButton: {
    backgroundColor: '#dc2626',
  },
  emptyText: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 8,
  },
});

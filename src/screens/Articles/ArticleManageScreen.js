import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import api, { postForm } from '../../services/api';
import colors from '../../theme';
import ArticleForm from '../../components/ArticleForm';
import ManageSectionHeader from '../../components/ManageSectionHeader';
import * as ImagePicker from 'expo-image-picker';

export default function ArticleManageScreen() {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('corporate');
  const [imageUrl, setImageUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);

  async function loadArticles() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/admin/articles');
      const items = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      setArticles(items);
    } catch (e) {
      setError(e?.message || 'Failed to load articles');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadArticles();
  }, []);

  function resetForm() {
    setTitle('');
    setBody('');
    setCategory('corporate');
    setImageUrl('');
    setIsPublished(true);
    setEditingArticle(null);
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
      const fileName = asset.fileName || 'article.jpg';
      const mimeType = asset.type === 'video' ? 'video/mp4' : 'image/jpeg';

      const formData = new FormData();
      formData.append('image', {
        uri,
        name: fileName,
        type: mimeType,
      });

      const res = await postForm('/api/admin/articles/upload-image', formData);
      if (res?.url) {
        setImageUrl(res.url);
      }
    } catch (e) {
      Alert.alert('Upload failed', e?.message || 'Failed to upload image');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit() {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Validation', 'Title and body are required.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      title: title.trim(),
      body: body.trim(),
      category,
      image_url: imageUrl.trim() || null,
      is_published: !!isPublished,
    };

    try {
      if (editingArticle) {
        const updated = await api.put(`/api/admin/articles/${editingArticle.id}`, payload);
        const updatedData = updated?.data || updated;
        setArticles((prev) => prev.map((a) => (a.id === updatedData.id ? updatedData : a)));
      } else {
        const created = await api.post('/api/admin/articles', payload);
        const createdData = created?.data || created;
        setArticles((prev) => [createdData, ...prev]);
      }
      resetForm();
    } catch (e) {
      setError(e?.message || 'Failed to save article');
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(article) {
    setEditingArticle(article);
    setTitle(article.title || '');
    setBody(article.body || '');
    setCategory(article.category || 'corporate');
    setImageUrl(article.image_url || '');
    setIsPublished(!!article.is_published);
  }

  function confirmDelete(article) {
    Alert.alert('Delete Article', `Are you sure you want to delete "${article.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => handleDelete(article) },
    ]);
  }

  async function handleDelete(article) {
    try {
      await api.del(`/api/admin/articles/${article.id}`);
      setArticles((prev) => prev.filter((a) => a.id !== article.id));
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to delete article');
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>You do not have permission to manage articles.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ManageSectionHeader
        icon="file-document-edit-outline"
        title="Manage Articles"
        subtitle="Publish and organize corporate and project news for employees."
      />

      <ArticleForm
        title={title}
        body={body}
        category={category}
        imageUrl={imageUrl}
        isPublished={isPublished}
        submitting={submitting}
        editing={!!editingArticle}
        onChangeTitle={setTitle}
        onChangeBody={setBody}
        onChangeCategory={setCategory}
        onChangeImageUrl={setImageUrl}
         onPickImage={pickImageFromLibrary}
         onTakePhoto={takePhotoWithCamera}
        onTogglePublished={() => setIsPublished((prev) => !prev)}
        onSubmit={handleSubmit}
        onCancel={resetForm}
      />

      <View style={styles.listHeaderRow}>
        <Text style={styles.listTitle}>Existing articles</Text>
        <TouchableOpacity onPress={loadArticles} disabled={loading}>
          <Text style={styles.refreshText}>{loading ? 'Refreshing...' : 'Refresh'}</Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {loading && articles.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item) => String(item.id)}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemCategory}>{(item.category || '').toUpperCase()}</Text>
                <Text style={styles.itemExcerpt} numberOfLines={2}>
                  {item.body}
                </Text>
                <Text style={[styles.badge, item.is_published ? styles.badgePublished : styles.badgeDraft]}>
                  {item.is_published ? 'Published' : 'Draft'}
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
          ListEmptyComponent={!loading ? <Text style={styles.emptyText}>No articles created yet.</Text> : null}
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
    marginBottom: 2,
  },
  itemCategory: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.lightGray,
    marginBottom: 4,
  },
  itemExcerpt: {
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
  badgePublished: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  badgeDraft: {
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

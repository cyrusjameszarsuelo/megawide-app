import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import colors from '../theme';

const CATEGORIES = [
  { key: 'corporate', label: 'Corporate' },
  { key: 'construction', label: 'Construction' },
  { key: 'ph1', label: 'PH1' },
  { key: 'pitx', label: 'PITX' },
  { key: 'carbon', label: 'Carbon' },
  { key: 'pcs', label: 'PCS' },
];

export default function ArticleForm({
  title,
  body,
  category,
  imageUrl,
  isPublished,
  submitting,
  editing,
  onChangeTitle,
  onChangeBody,
  onChangeCategory,
  onChangeImageUrl,
  onPickImage,
  onTakePhoto,
  onTogglePublished,
  onSubmit,
  onCancel,
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Article details</Text>
      <Text style={styles.subheading}>{editing ? 'Edit article' : 'Create a new article'}</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={onChangeTitle}
          placeholder="Enter article title"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Body</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          value={body}
          onChangeText={onChangeBody}
          placeholder="Write the article body"
          multiline
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryRow}>
          {CATEGORIES.map((cat) => {
            const isActive = category === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[styles.categoryPill, isActive ? styles.categoryPillActive : styles.categoryPillInactive]}
                activeOpacity={0.9}
                onPress={() => onChangeCategory(cat.key)}
              >
                <Text style={[styles.categoryPillText, isActive ? styles.categoryPillTextActive : styles.categoryPillTextInactive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Image URL (optional)</Text>
        <TextInput
          style={styles.input}
          value={imageUrl}
          onChangeText={onChangeImageUrl}
          placeholder="https://example.com/article.jpg"
          autoCapitalize="none"
        />
        <View style={styles.imageActionsRow}>
          <TouchableOpacity style={styles.imageButton} onPress={onPickImage}>
            <Text style={styles.imageButtonText}>Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imageButton} onPress={onTakePhoto}>
            <Text style={styles.imageButtonText}>Camera</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.formGroup, styles.publishRow]}>
        <Text style={styles.label}>Publish status</Text>
        <TouchableOpacity
          style={[styles.publishBadge, isPublished ? styles.publishBadgeOn : styles.publishBadgeOff]}
          onPress={onTogglePublished}
        >
          <Text style={styles.publishBadgeText}>{isPublished ? 'Published' : 'Draft'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionsRow}>
        {editing && (
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={onCancel}
            disabled={submitting}
          >
            <Text style={[styles.buttonText, styles.secondaryButtonText]}>Cancel</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={submitting}>
          <Text style={styles.buttonText}>
            {submitting ? 'Saving...' : editing ? 'Update Article' : 'Create Article'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.98)',
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 16,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.black,
    marginBottom: 4,
  },
  subheading: {
    fontSize: 13,
    color: 'rgba(0,0,0,0.65)',
    marginBottom: 12,
  },
  formGroup: {
    marginBottom: 12,
  },
  imageActionsRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  imageButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  imageButtonText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 4,
    color: colors.black,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryPillInactive: {
    backgroundColor: 'transparent',
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoryPillTextActive: {
    color: '#fff',
  },
  categoryPillTextInactive: {
    color: 'rgba(0,0,0,0.7)',
  },
  publishRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  publishBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  publishBadgeOn: {
    backgroundColor: '#dcfce7',
  },
  publishBadgeOff: {
    backgroundColor: '#fee2e2',
  },
  publishBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  secondaryButton: {
    backgroundColor: '#e5e7eb',
    marginRight: 8,
  },
  secondaryButtonText: {
    color: '#374151',
  },
});

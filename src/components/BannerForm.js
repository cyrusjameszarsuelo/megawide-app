import React from 'react';
import { View, Text, TextInput, Switch, StyleSheet, TouchableOpacity } from 'react-native';
import colors from '../theme';

export default function BannerForm({
  title,
  description,
  imageUrl,
  isActive,
  submitting,
  editing,
  onChangeTitle,
  onChangeDescription,
  onChangeImageUrl,
  onChangeIsActive,
  onPickImage,
  onTakePhoto,
  onSubmit,
  onCancel,
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Banner details</Text>
      <Text style={styles.subheading}>{editing ? 'Edit banner information' : 'Create a new banner'}</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={onChangeTitle}
          placeholder="Enter banner title"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          value={description}
          onChangeText={onChangeDescription}
          placeholder="Enter banner description"
          multiline
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Image URL (optional)</Text>
        <TextInput
          style={styles.input}
          value={imageUrl}
          onChangeText={onChangeImageUrl}
          placeholder="https://example.com/banner.jpg"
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

      <View style={[styles.formGroup, styles.switchRow]}>
        <Text style={styles.label}>Active</Text>
        <Switch value={isActive} onValueChange={onChangeIsActive} />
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
            {submitting ? 'Saving...' : editing ? 'Update Banner' : 'Create Banner'}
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
    minHeight: 80,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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

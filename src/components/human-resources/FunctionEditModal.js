import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../theme';

export default function FunctionEditModal({ visible, initial = null, parentId = null, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (initial) {
      setName(initial.name || initial.label || '');
      setDescription(initial.description || '');
    } else {
      setName('');
      setDescription('');
    }
  }, [initial, visible]);

  const submit = () => {
    const payload = {
      ...(initial || {}),
      name: name || undefined,
      description: description || undefined,
      parentId: parentId || undefined,
    };
    if (typeof onSubmit === 'function') onSubmit(payload);
  };

  return (
    <Modal visible={!!visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <Pressable style={styles.xWrap} onPress={onClose} accessibilityLabel="Close dialog">
            <MaterialIcons name="close" size={20} color="#444" />
          </Pressable>

          <Text style={styles.title}>{initial && initial.id ? 'Edit Function' : parentId ? 'Add Subfunction' : 'Add Function'}</Text>

          <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} />
          <TextInput placeholder="Description" value={description} onChangeText={setDescription} style={styles.input} />

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={onClose} accessibilityLabel="Cancel">
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primary} onPress={submit} accessibilityLabel="Save">
              <Text style={styles.primaryText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 520, backgroundColor: '#fff', borderRadius: 12, padding: 18, elevation: 8 },
  xWrap: { position: 'absolute', right: 10, top: 10, padding: 6 },
  title: { fontSize: 18, fontWeight: '700', color: colors.black || '#222', marginBottom: 12, textAlign: 'left' },
  input: { borderWidth: 1, borderColor: '#eee', padding: 10, marginBottom: 10, borderRadius: 8 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  primary: { backgroundColor: colors.primary || '#0a84ff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  primaryText: { color: '#fff', fontWeight: '600' },
  cancel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginRight: 8 },
  cancelText: { color: '#333', fontWeight: '600' },
});

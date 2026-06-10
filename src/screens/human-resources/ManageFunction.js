import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../theme';
import NetInfo from '@react-native-community/netinfo';
import * as FSApi from '../../api/functional_structure';
import { runQuery, addSyncQueueEntry } from '../../services/db';

function makeId(prefix = 'c') {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

export default function ManageFunction({ visible, initial = null, parentId = null, onClose = () => {}, onSaved = () => {} }) {
  // initial may be either a normalized item from FunctionalStructure or a raw API function object
  const toState = (init) => {
    if (!init) return { functionId: null, function: '', subfunctions: [] };
    // detect API shape
    if (init.functionId || init.function || init.subfunctions) {
      return {
        functionId: init.functionId || null,
        function: init.function || '',
        subfunctions: (init.subfunctions || []).map((sf) => ({ id: sf.id || null, subfunction: sf.subfunction || '', descriptions: (sf.descriptions || []).map((d) => ({ id: d.id || null, description: d.description || '' })) })),
      };
    }

    // normalized shape from FunctionalStructure: { id: 'f3', name, children: [{ id: 'f3c7', name, subchildren: [...] }] }
    const fsid = init.id || null;
    return {
      functionId: fsid ? (fsid.match(/(\d+)$/) ? Number(fsid.match(/(\d+)$/)[1]) : null) : null,
      function: init.name || init.label || '',
      subfunctions: (init.children || []).map((c) => ({ id: c.id && c.id.match(/(\d+)$/) ? Number(c.id.match(/(\d+)$/)[1]) : null, subfunction: c.name || c.label || '', descriptions: (c.subchildren || []).map((s) => ({ id: s.descriptionId || (s.id && (s.id.match(/(\d+)$/) ? Number(s.id.match(/(\d+)$/)[1]) : null)) || null, description: s.label || s.description || '' })) })),
    };
  };

  const [state, setState] = useState(toState(initial));
  useEffect(() => setState(toState(initial)), [initial, visible]);

  const updateField = (path, value) => {
    // path like ['subfunctions', idx, 'subfunction'] or ['function']
    const copy = JSON.parse(JSON.stringify(state));
    let cur = copy;
    for (let i = 0; i < path.length - 1; i++) cur = cur[path[i]];
    cur[path[path.length - 1]] = value;
    setState(copy);
  };

  const addSubfunction = () => {
    const next = { id: makeId('s'), subfunction: '', descriptions: [] };
    setState((s) => ({ ...s, subfunctions: (s.subfunctions || []).concat([next]) }));
  };

  const removeSubfunction = (idx) => {
    setState((s) => ({ ...s, subfunctions: (s.subfunctions || []).filter((_, i) => i !== idx) }));
  };

  const addDescription = (subIdx) => {
    setState((s) => {
      const copy = JSON.parse(JSON.stringify(s));
      copy.subfunctions[subIdx].descriptions.push({ id: makeId('d'), description: '' });
      return copy;
    });
  };

  const removeDescription = (subIdx, descIdx) => {
    setState((s) => {
      const copy = JSON.parse(JSON.stringify(s));
      copy.subfunctions[subIdx].descriptions = copy.subfunctions[subIdx].descriptions.filter((_, i) => i !== descIdx);
      return copy;
    });
  };

  const validate = () => {
    if (!state.function || !state.function.trim()) {
      Alert.alert('Validation', 'Function name is required');
      return false;
    }
    for (const sf of state.subfunctions || []) {
      if (!sf.subfunction || !sf.subfunction.trim()) { Alert.alert('Validation', 'Subfunction name is required'); return false; }
      for (const d of sf.descriptions || []) {
        if (!d.description || !d.description.trim()) { Alert.alert('Validation', 'Description text is required'); return false; }
      }
    }
    return true;
  };

  const save = async () => {
    if (!validate()) return;
    const net = await NetInfo.fetch();
    const payload = {
      functionId: state.functionId || null,
      function: state.function,
      subfunctions: (state.subfunctions || []).map((sf) => ({ id: (typeof sf.id === 'number') ? sf.id : null, subfunction: sf.subfunction, descriptions: (sf.descriptions || []).map((d) => ({ id: (typeof d.id === 'number') ? d.id : null, description: d.description })) })),
    };

    // If a parentId was provided (we're adding a subfunction), ensure payload has functionId
    if (parentId && !payload.functionId) {
      payload.functionId = parentId.match && parentId.match(/(\d+)$/) ? Number(parentId.match(/(\d+)$/)[1]) : null;
    }

    if (net.isConnected) {
        try {
        console.log('ManageFunction.save payload:', JSON.stringify(payload));
        await FSApi.manageFunction(payload);
        // refresh cache
        try {
          const fresh = await FSApi.getFunctionalStructure();
          if (Array.isArray(fresh)) await runQuery(`INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`, ['function_positions', JSON.stringify(fresh), Date.now()]);
          else if (fresh && Array.isArray(fresh.data)) await runQuery(`INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`, ['function_positions', JSON.stringify(fresh.data), Date.now()]);
        } catch (e) {}
        // signal success to parent
        onSaved && onSaved(payload, { saved: true, queued: false });
        onClose && onClose();
      } catch (e) {
        console.warn('ManageFunction.save: manageFunction failed', e);
        const detail = (e && e.body) ? (typeof e.body === 'object' ? JSON.stringify(e.body) : String(e.body)) : (e && e.message ? String(e.message) : String(e));
        Alert.alert('Error', `Failed saving. Server response: ${detail}. Changes will be queued.`);
        try { await addSyncQueueEntry('manage_function', 'manage', payload); } catch (ee) { console.warn('ManageFunction.save: queue failed', ee); }
        // signal queued to parent
        onSaved && onSaved(payload, { saved: false, queued: true });
        onClose && onClose();
      }
    } else {
      try { await addSyncQueueEntry('manage_function', 'manage', payload); } catch (e) { console.warn('ManageFunction.save: queue offline failed', e); }
      onSaved && onSaved(payload, { saved: false, queued: true });
      onClose && onClose();
    }
  };

  return (
    <Modal visible={!!visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{state.functionId ? 'Edit Function' : 'Manage Function'}</Text>
            <TouchableOpacity onPress={onClose}><MaterialIcons name="close" size={20} color="#444" /></TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 520 }}>
            <Text style={styles.label}>Function name</Text>
            <TextInput style={styles.input} value={state.function} onChangeText={(t) => setState((s) => ({ ...s, function: t }))} />

            <View style={styles.subHeaderRow}>
              <Text style={styles.subtitle}>Subfunctions</Text>
              <TouchableOpacity onPress={addSubfunction} style={styles.addBtn} accessibilityRole="button" accessibilityLabel="Add subfunction">
                <View style={styles.addIconWrap}><MaterialIcons name="add" size={16} color="#fff" /></View>
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>

            {(state.subfunctions || []).map((sf, si) => (
                <View key={sf.id || si} style={styles.subCard}>
                <View style={styles.rowBetween}>
                  <TextInput placeholder="Subfunction" style={[styles.input, { flex: 1 }]} value={sf.subfunction} onChangeText={(t) => updateField(['subfunctions', si, 'subfunction'], t)} />
                  <TouchableOpacity onPress={() => removeSubfunction(si)} style={{ marginLeft: 8 }}><MaterialIcons name="delete" size={20} color="#ff3b30" /></TouchableOpacity>
                </View>
                <Text style={styles.smallLabel}>Descriptions</Text>
                {(sf.descriptions || []).map((d, di) => (
                  <View key={d.id || di} style={styles.descRow}>
                    <TextInput
                      placeholder="Description"
                      style={[styles.input, styles.textarea, { flex: 1 }]}
                      value={d.description}
                      onChangeText={(t) => updateField(['subfunctions', si, 'descriptions', di, 'description'], t)}
                      multiline={true}
                      numberOfLines={4}
                      textAlignVertical="top"
                    />
                    <TouchableOpacity onPress={() => removeDescription(si, di)} style={{ marginLeft: 8 }}><MaterialIcons name="delete" size={20} color="#ff3b30" /></TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity onPress={() => addDescription(si)} style={styles.addDescBtn} accessibilityRole="button" accessibilityLabel="Add description">
                  <View style={styles.addIconWrapSmall}><MaterialIcons name="add" size={14} color="#fff" /></View>
                  <Text style={styles.addDescText}>Add description</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={styles.primary} onPress={save}><Text style={styles.primaryText}>Save</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  card: { width: '100%', maxWidth: 820, backgroundColor: '#fff', borderRadius: 12, padding: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  label: { fontWeight: '700', marginTop: 6 },
  subtitle: { fontWeight: '700', marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#eee', padding: 10, marginTop: 8, borderRadius: 8 },
  textarea: { minHeight: 84, paddingTop: 10, paddingBottom: 10, textAlignVertical: 'top' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
  primary: { backgroundColor: colors.primary || '#0a84ff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  primaryText: { color: '#fff', fontWeight: '600' },
  cancel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginRight: 8 },
  cancelText: { color: '#333', fontWeight: '600' },
  subCard: { marginTop: 10, padding: 8, backgroundColor: '#fafafa', borderRadius: 8 },
  descRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  subHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  addBtn: { flexDirection: 'row', alignItems: 'center' },
  addIconWrap: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  addBtnText: { color: colors.primary, fontWeight: '600' },
  addDescBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  addIconWrapSmall: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  addDescText: { color: colors.primary, fontWeight: '600' },
  smallLabel: { color: '#666', marginTop: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center' },
});

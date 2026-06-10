import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../theme';
import * as FSApi from '../../api/functional_structure';
import { useRefresh } from '../../contexts/RefreshContext';

export default function ManageDescription({ navigation, route }) {
  const { subfunctionId, paramId, subfunctionDescriptionId } = (route && route.params) || {};
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    deliverable: '',
    frequency_deliverable: '',
    responsible: '',
    accountable: '',
    support: '',
    consulted: '',
    informed: '',
  });
  const [origSubfunctionId, setOrigSubfunctionId] = useState(subfunctionDescriptionId || null);
  const [isExisting, setIsExisting] = useState(!!paramId);
  const { refresh } = useRefresh();

  const navigateToFunctional = () => {
    try {
      let rootNav = navigation;
      try {
        while (rootNav && typeof rootNav.getParent === 'function') {
          const p = rootNav.getParent();
          if (!p) break;
          rootNav = p;
        }
      } catch (e) {
        // ignore
      }
      if (rootNav && typeof rootNav.navigate === 'function') {
        // navigate to Drawer -> HumanResources -> Functional tab
        rootNav.navigate('HumanResources', { screen: 'Functional' });
        return;
      }
    } catch (e) {
      // fallback to navigator.goBack
      try { navigation.goBack(); } catch (ee) {}
    }
  };

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!paramId) return;
      setLoading(true);
      try {
        const res = await FSApi.getDescription(paramId);
        // API may return object directly or { data: obj }
        const payload = res && res.data ? res.data : res;
        if (!mounted) return;
        if (payload) {
          setForm({
            deliverable: payload.deliverable || payload.description || '',
            frequency_deliverable: payload.frequency_deliverable || payload.frequency || '',
            responsible: payload.responsible || '',
            accountable: payload.accountable || '',
            support: payload.support || '',
            consulted: payload.consulted || '',
            informed: payload.informed || '',
          });
          // capture parent subfunction id if provided by API so we can include it on update
          const parentId = payload.subfunction_description_id || payload.subfunction_id || payload.subfunctionId || payload.subfunctionDescriptionId || null;
          if (parentId) setOrigSubfunctionId(parentId);
          setIsExisting(true);
        }
      } catch (e) {
        console.warn('ManageDescription: failed to load description', e);
        // If the description was not found (404), treat as create/new and do not surface an error
        if (e && e.status === 404) {
          // leave form empty so user can create a new one
          setIsExisting(false);
          if (subfunctionId) setOrigSubfunctionId(subfunctionId);
        } else {
          Alert.alert('Error', 'Failed loading description for edit.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [paramId]);

  const update = (key, value) => setForm((s) => ({ ...s, [key]: value }));

  const validate = () => {
    if (!form.deliverable || !form.deliverable.trim()) {
      Alert.alert('Validation', 'Deliverable is required');
      return false;
    }
    return true;
  };

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      // Determine parent subfunction_description id to include (prefer existing subfunction_description id)
      const parentIdToUse = origSubfunctionId || subfunctionId || null;
      if (!parentIdToUse) {
        Alert.alert('Error', 'Unable to determine parent subfunction. Cannot save description.');
        setSubmitting(false);
        return;
      }

      // Include both keys to test backend expectations; include id when updating
      const payloadBase = { subfunction_description_id: Number(parentIdToUse), subfunction_id: Number(parentIdToUse), ...form };
      const payload = isExisting ? { id: paramId, ...payloadBase } : payloadBase;
      console.log('ManageDescription.submit payload', JSON.stringify(payload));
      try {
        const res = await FSApi.manageDescription(payload);
        console.log('ManageDescription: manageDescription response', res);
        // If backend returns message, show it to the user
        if (res && res.message) {
          Alert.alert('Saved', String(res.message), [{ text: 'OK', onPress: () => navigateToFunctional() }]);
        }
      } catch (ee) {
        console.warn('ManageDescription: manageDescription API error', ee, ee && ee.body);
        throw ee;
      }
      // success
      try { await refresh(); } catch (e) { /* ignore refresh errors */ }
      Alert.alert('Saved', 'Function description saved successfully.', [{ text: 'OK', onPress: () => navigateToFunctional() }]);
    } catch (e) {
      console.warn('ManageDescription.submit failed', e);
      const msg = (e && e.body) ? (typeof e.body === 'object' ? JSON.stringify(e.body) : String(e.body)) : (e && e.message ? String(e.message) : String(e));
      Alert.alert('Error', `Failed saving: ${msg}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigateToFunctional()} style={styles.closeBtn}><MaterialIcons name="arrow-back" size={22} color="#333" /></TouchableOpacity>
        <Text style={styles.title}>{paramId ? 'Edit Description' : 'Add Description'}</Text>
        <View style={{ width: 44 }} />
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Deliverable</Text>
          <TextInput style={styles.input} value={form.deliverable} onChangeText={(t) => update('deliverable', t)} placeholder="Deliverable" />

          <Text style={styles.label}>Frequency</Text>
          <TextInput style={styles.input} value={form.frequency_deliverable} onChangeText={(t) => update('frequency_deliverable', t)} placeholder="Frequency of deliverable" />

          <Text style={styles.label}>Responsible</Text>
          <TextInput style={styles.input} value={form.responsible} onChangeText={(t) => update('responsible', t)} placeholder="Responsible" />

          <Text style={styles.label}>Accountable</Text>
          <TextInput style={styles.input} value={form.accountable} onChangeText={(t) => update('accountable', t)} placeholder="Accountable" />

          <Text style={styles.label}>Support</Text>
          <TextInput style={styles.input} value={form.support} onChangeText={(t) => update('support', t)} placeholder="Support" />

          <Text style={styles.label}>Consulted</Text>
          <TextInput style={styles.input} value={form.consulted} onChangeText={(t) => update('consulted', t)} placeholder="Consulted" />

          <Text style={styles.label}>Informed</Text>
          <TextInput style={styles.input} value={form.informed} onChangeText={(t) => update('informed', t)} placeholder="Informed" />

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={() => navigateToFunctional()} disabled={submitting}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.primary, submitting ? { opacity: 0.7 } : null]} onPress={submit} disabled={submitting}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Save</Text>}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  closeBtn: { width: 44, alignItems: 'flex-start' },
  title: { fontSize: 16, fontWeight: '700' },
  body: { padding: 16, paddingBottom: 40 },
  label: { fontWeight: '700', marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#eee', padding: 10, marginTop: 8, borderRadius: 8 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20 },
  primary: { backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 8 },
  primaryText: { color: '#fff', fontWeight: '600' },
  cancel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, marginRight: 8 },
  cancelText: { color: '#333', fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

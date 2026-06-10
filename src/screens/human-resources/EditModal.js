import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, Pressable, Switch, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../theme';

export default function EditModal({ visible, node, onClose, onSubmit }) {
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [positionTitle, setPositionTitle] = useState('');
  const [pid, setPid] = useState('');
  const [email, setEmail] = useState('');
  const [empNo, setEmpNo] = useState('');
  const [nickname, setNickname] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [positionTitleId, setPositionTitleId] = useState('');
  const [reporting, setReporting] = useState('');
  const [levelId, setLevelId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [sbuId, setSbuId] = useState('');
  const [deptHead, setDeptHead] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [company, setCompany] = useState('');
  const [image, setImage] = useState('');
  const [userId, setUserId] = useState('');
  const [department, setDepartment] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (node) {
      // Prefill from known fields (support legacy `name`/`title` too)
      if (node.firstname || node.lastname) {
        setFirstname(node.firstname || '');
        setLastname(node.lastname || '');
      } else if (node.name) {
        const parts = (node.name || '').split(/\s+/);
        setFirstname(parts.shift() || '');
        setLastname(parts.join(' ') || '');
      } else {
        setFirstname('');
        setLastname('');
      }

      setPositionTitle(node.position_title || node.title || node.position || '');
      setPositionTitleId(node.position_title_id ?? node.position_title ?? node.title_id ?? '');
      setPid(node.pid != null ? String(node.pid) : node.parentId != null ? String(node.parentId) : '');
      setEmail(node.metadata?.email || node.email || '');
      setEmpNo(node.metadata?.emp_no || node.emp_no || '');
      setDepartment(node.metadata?.department || node.department || '');
      setNickname(node.nickname ?? node.metadata?.nickname ?? '');
      setDisplayName(node.name ?? '');
      setReporting(node.reporting ?? node.reportsTo ?? node.parentId ?? '');
      setLevelId(node.level_id ?? node.levelId ?? '');
      setDepartmentId(node.department_id ?? node.departmentId ?? node.department ?? '');
      setSbuId(node.sbu_id ?? node.sbuId ?? '');
      setDeptHead(!!(node.dept_head ?? node.isDeptHead ?? false));
      setIsAdmin(!!(node.is_admin ?? node.isAdmin ?? false));
      setCompany(node.company ?? '');
      setImage(node.image ?? node.avatarUrl ?? '');
      setUserId(node.user_id ?? node.metadata?.user_id ?? node.userId ?? '');
      setIsActive(typeof node.is_active === 'boolean' ? node.is_active : true);
    } else {
      setFirstname('');
      setLastname('');
      setPositionTitle('');
      setPid('');
      setEmail('');
      setEmpNo('');
      setDepartment('');
      setIsActive(true);
    }
  }, [node, visible]);

  const submit = () => {
    const payload = {
      ...(node || {}),
      firstname: firstname || undefined,
      lastname: lastname || undefined,
      nickname: nickname || undefined,
      name: displayName || undefined,
      email: email || undefined,
      position_title_id: positionTitleId === '' ? undefined : (isNaN(Number(positionTitleId)) ? positionTitleId : Number(positionTitleId)),
      reporting: reporting === '' ? undefined : (isNaN(Number(reporting)) ? reporting : Number(reporting)),
      emp_no: empNo || undefined,
      level_id: levelId === '' ? undefined : (isNaN(Number(levelId)) ? levelId : Number(levelId)),
      department_id: departmentId || undefined,
      sbu_id: sbuId === '' ? undefined : (isNaN(Number(sbuId)) ? sbuId : Number(sbuId)),
      dept_head: typeof deptHead === 'boolean' ? deptHead : undefined,
      is_admin: typeof isAdmin === 'boolean' ? isAdmin : undefined,
      company: company || undefined,
      image: image || undefined,
      pid: pid === '' ? undefined : (isNaN(Number(pid)) ? pid : Number(pid)),
      user_id: userId === '' ? undefined : (isNaN(Number(userId)) ? userId : Number(userId)),
      is_active: typeof isActive === 'boolean' ? isActive : undefined,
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

          <Text style={styles.title}>{node && node.id ? 'Edit Node' : 'Add Node'}</Text>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <TextInput placeholder="First name" value={firstname} onChangeText={setFirstname} style={styles.input} />
            <TextInput placeholder="Last name" value={lastname} onChangeText={setLastname} style={styles.input} />
            <TextInput placeholder="Nickname" value={nickname} onChangeText={setNickname} style={styles.input} />
            <TextInput placeholder="Display name" value={displayName} onChangeText={setDisplayName} style={styles.input} />
            <TextInput placeholder="Position title (id)" value={String(positionTitleId)} onChangeText={setPositionTitleId} style={styles.input} keyboardType="numeric" />
            <TextInput placeholder="Parent ID (pid)" value={pid} style={[styles.input, styles.disabled]} editable={false} />
            <TextInput placeholder="Reporting (manager id)" value={String(reporting)} onChangeText={setReporting} style={styles.input} keyboardType="numeric" />
            <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" />
            <TextInput placeholder="Employee no" value={empNo} onChangeText={setEmpNo} style={styles.input} />
            <TextInput placeholder="Level id" value={String(levelId)} onChangeText={setLevelId} style={styles.input} keyboardType="numeric" />
            <TextInput placeholder="Department id" value={String(departmentId)} onChangeText={setDepartmentId} style={styles.input} />
            <TextInput placeholder="SBU id" value={String(sbuId)} onChangeText={setSbuId} style={styles.input} keyboardType="numeric" />
            <TextInput placeholder="Company" value={company} onChangeText={setCompany} style={styles.input} />
            <TextInput placeholder="Image URL" value={image} onChangeText={setImage} style={styles.input} />
            <TextInput placeholder="User id" value={String(userId)} onChangeText={setUserId} style={styles.input} keyboardType="numeric" />
          </ScrollView>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ marginRight: 8 }}>Active</Text>
            <Switch value={!!isActive} onValueChange={setIsActive} />
          </View>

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
  card: { width: '100%', maxWidth: 520, backgroundColor: '#fff', borderRadius: 12, padding: 18, elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, maxHeight: '80%' },
  xWrap: { position: 'absolute', right: 10, top: 10, padding: 6 },
  title: { fontSize: 18, fontWeight: '700', color: colors.black || '#222', marginBottom: 12, textAlign: 'left' },
  input: { borderWidth: 1, borderColor: '#eee', padding: 10, marginBottom: 10, borderRadius: 8 },
  disabled: { backgroundColor: '#f6f6f6', color: '#777' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  primary: { backgroundColor: colors.primary || '#0a84ff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  primaryText: { color: '#fff', fontWeight: '600' },
  cancel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginRight: 8 },
  cancelText: { color: '#333', fontWeight: '600' },
});

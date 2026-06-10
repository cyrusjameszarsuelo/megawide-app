import React, { useMemo, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../theme';

function asArray(v) {
  return Array.isArray(v) ? v : [];
}

function safeNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function TableHeader({ columns }) {
  return (
    <View style={[styles.row, styles.headerRow]}>
      {columns.map((c) => (
        <Text key={c} style={[styles.cell, styles.headerCell]} numberOfLines={1}>
          {c}
        </Text>
      ))}
    </View>
  );
}

function TableRow({ cells, bold = false }) {
  return (
    <View style={[styles.row, bold ? styles.totalRow : null]}>
      {cells.map((c, idx) => (
        <Text
          key={String(idx)}
          style={[styles.cell, bold ? styles.totalCell : null]}
          numberOfLines={1}
        >
          {String(c)}
        </Text>
      ))}
    </View>
  );
}

export default function PlantillaModal({
  visible,
  onClose,
  orgHeadCount,
  orgHeadCountPerDept,
  loading = false,
  error = null,
  onRetry,
}) {
  const headCountData = asArray(orgHeadCount?.data);
  const totals = orgHeadCount?.totals || { headcount: 0, filled: 0, vacant: 0 };
  const perDeptData = asArray(orgHeadCountPerDept?.data);

  const [activeTab, setActiveTab] = useState(1); // 1 = Headcount
  const [activeDepartment, setActiveDepartment] = useState('');

  const departmentTabs = useMemo(() => {
    return headCountData.map((row, idx) => ({
      key: idx + 2,
      department: row?.department ?? row?.dept ?? row?.name ?? '—',
      row,
    }));
  }, [headCountData]);

  const selectedDeptRow = useMemo(() => {
    if (activeTab === 1) return null;
    const found = departmentTabs.find((t) => t.key === activeTab);
    return found?.row || null;
  }, [activeTab, departmentTabs]);

  const filteredPerDept = useMemo(() => {
    if (activeTab === 1) return [];
    const deptName = activeDepartment;
    if (!deptName) return [];
    return perDeptData.filter((r) => {
      const d = r?.department ?? r?.dept ?? r?.name;
      return String(d || '') === String(deptName);
    });
  }, [activeTab, activeDepartment, perDeptData]);

  const openDeptTab = (t) => {
    setActiveTab(t.key);
    setActiveDepartment(String(t.department || ''));
  };

  const columns = ['Department', 'Approved', 'Filled', 'Vacant'];
  const deptColumns = ['Position', 'Approved', 'Filled', 'Vacant'];

  return (
    <Modal visible={!!visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={styles.title}>Plantilla</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={typeof onRetry === 'function' ? onRetry : undefined}
                accessibilityLabel="Refresh plantilla"
                disabled={loading || typeof onRetry !== 'function'}
                style={[styles.iconBtn, (loading || typeof onRetry !== 'function') ? { opacity: 0.5 } : null]}
              >
                <MaterialIcons name="refresh" size={20} color="#444" />
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} accessibilityLabel="Close plantilla" style={styles.iconBtn}>
                <MaterialIcons name="close" size={20} color="#444" />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 1 ? styles.tabBtnActive : null]}
              onPress={() => setActiveTab(1)}
              accessibilityLabel="Headcount tab"
            >
              <Text style={[styles.tabText, activeTab === 1 ? styles.tabTextActive : null]}>Headcount</Text>
            </TouchableOpacity>

            {departmentTabs.map((t) => (
              <TouchableOpacity
                key={String(t.key)}
                style={[styles.tabBtn, activeTab === t.key ? styles.tabBtnActive : null]}
                onPress={() => openDeptTab(t)}
                accessibilityLabel={`Department tab ${t.department}`}
              >
                <Text style={[styles.tabText, activeTab === t.key ? styles.tabTextActive : null]} numberOfLines={1}>
                  {t.department}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator />
              <Text style={styles.loadingText}>Loading headcount…</Text>
            </View>
          ) : error ? (
            <View style={styles.errorWrap}>
              <Text style={styles.errorTitle}>Could not load Plantilla</Text>
              <Text style={styles.errorText} numberOfLines={5}>
                {String(error)}
              </Text>
            </View>
          ) : (
            <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: 12 }}>
              {activeTab === 1 ? (
                <View style={styles.tableWrap}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <View style={styles.table}>
                      <TableHeader columns={columns} />
                      {headCountData.length === 0 ? (
                        <View style={styles.emptyWrap}>
                          <Text style={styles.emptyText}>No headcount data available.</Text>
                        </View>
                      ) : null}
                      {headCountData.map((row, idx) => {
                        const department = row?.department ?? row?.dept ?? row?.name ?? '—';
                        const headcount = safeNumber(row?.headcount ?? row?.approved);
                        const vacant = safeNumber(row?.vacant);
                        const filled = headcount - vacant;
                        return (
                          <TableRow
                            key={String(idx)}
                            cells={[department, headcount, filled, vacant]}
                          />
                        );
                      })}
                      <TableRow
                        bold
                        cells={[
                          'TOTAL',
                          safeNumber(totals?.headcount),
                          safeNumber(totals?.filled),
                          safeNumber(totals?.vacant),
                        ]}
                      />
                    </View>
                  </ScrollView>
                </View>
              ) : (
                <View style={styles.tableWrap}>
                  <Text style={styles.deptTitle} numberOfLines={1}>
                    {activeDepartment || selectedDeptRow?.department || 'Department'}
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                    <View style={styles.table}>
                      <TableHeader columns={deptColumns} />
                      {filteredPerDept.length === 0 ? (
                        <View style={styles.emptyWrap}>
                          <Text style={styles.emptyText}>No rows for this department.</Text>
                        </View>
                      ) : null}
                      {filteredPerDept.map((dept, idx) => {
                        const level = dept?.level ?? dept?.position ?? dept?.title ?? '—';
                        const headcount = safeNumber(dept?.headcount ?? dept?.approved);
                        const vacant = safeNumber(dept?.vacant);
                        const filled = headcount - vacant;
                        return (
                          <TableRow
                            key={String(idx)}
                            cells={[level, headcount, filled, vacant]}
                          />
                        );
                      })}
                      {(() => {
                        const headcount = safeNumber(selectedDeptRow?.headcount ?? selectedDeptRow?.approved);
                        const vacant = safeNumber(selectedDeptRow?.vacant);
                        const filled = headcount - vacant;
                        return <TableRow bold cells={['TOTAL', headcount, filled, vacant]} />;
                      })()}
                    </View>
                  </ScrollView>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 18 },
  card: { width: '100%', maxWidth: 920, backgroundColor: '#fff', borderRadius: 12, padding: 14, maxHeight: '90%' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  title: { fontSize: 18, fontWeight: '800', color: colors.black || '#111' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: { padding: 6 },

  tabRow: { gap: 8, paddingBottom: 10 },
  tabBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: '#f3f4f6', borderWidth: 1, borderColor: '#e5e7eb' },
  tabBtnActive: { backgroundColor: colors.primary || '#0a84ff', borderColor: colors.primary || '#0a84ff' },
  tabText: { fontWeight: '800', color: '#111', fontSize: 12, maxWidth: 200 },
  tabTextActive: { color: '#fff' },

  // Use a bounded height like other modals in this app (prevents a zero-height flex issue)
  body: { maxHeight: 560 },
  tableWrap: { marginTop: 6 },
  deptTitle: { fontSize: 14, fontWeight: '800', color: '#111', marginBottom: 8 },

  table: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, overflow: 'hidden', minWidth: 520 },
  row: { flexDirection: 'row' },
  cell: { flex: 1, paddingVertical: 10, paddingHorizontal: 10, borderRightWidth: 1, borderRightColor: '#e5e7eb', color: '#111' },
  headerRow: { backgroundColor: '#f9fafb' },
  headerCell: { fontWeight: '900' },
  totalRow: { backgroundColor: '#f9fafb' },
  totalCell: { fontWeight: '900' },

  loadingWrap: { paddingVertical: 24, alignItems: 'center', gap: 8 },
  loadingText: { color: colors.darkGray || '#6b7280', fontWeight: '700' },

  errorWrap: { paddingVertical: 18 },
  errorTitle: { fontWeight: '900', color: '#111', marginBottom: 8 },
  errorText: { color: colors.darkGray || '#6b7280' },

  emptyWrap: { paddingVertical: 12, paddingHorizontal: 10 },
  emptyText: { color: colors.darkGray || '#6b7280', fontWeight: '700' },
});

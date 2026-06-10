import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../theme';

export default function ModalDetail({ visible, onClose, item }) {

    if (!item) return null;
    const renderVal = (v) => {
        if (!v && v !== 0) return '-';
        if (Array.isArray(v)) return v.join(', ');
        return String(v);
    };

    return (
        <Modal visible={!!visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.backdrop}>
                <View style={styles.card}>
                    <TouchableOpacity style={styles.xWrap} onPress={onClose} accessibilityLabel="Close detail">
                        <MaterialIcons name="close" size={20} color="#444" />
                    </TouchableOpacity>
                    <Text style={styles.title}>{item.subfunction || item.label || 'Details'}</Text>
                    <ScrollView style={{ maxHeight: 360, marginTop: 8 }}>
                        <Text style={styles.fieldLabel}>Deliverable</Text>
                        <Text style={styles.fieldValue}>{renderVal(item.deliverable)}</Text>

                        <Text style={styles.fieldLabel}>Frequency</Text>
                        <Text style={styles.fieldValue}>{renderVal(item.frequency_deliverable)}</Text>

                        <Text style={styles.fieldLabel}>Responsible</Text>
                        <Text style={styles.fieldValue}>{renderVal(item.responsible)}</Text>

                        <Text style={styles.fieldLabel}>Accountable</Text>
                        <Text style={styles.fieldValue}>{renderVal(item.accountable)}</Text>

                        <Text style={styles.fieldLabel}>Support</Text>
                        <Text style={styles.fieldValue}>{renderVal(item.support)}</Text>

                        <Text style={styles.fieldLabel}>Consulted</Text>
                        <Text style={styles.fieldValue}>{renderVal(item.consulted)}</Text>

                        <Text style={styles.fieldLabel}>Informed</Text>
                        <Text style={styles.fieldValue}>{renderVal(item.informed)}</Text>
                    </ScrollView>

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.primary} onPress={onClose} accessibilityLabel="Close detail">
                            <Text style={styles.primaryText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 20 },
    card: { width: '100%', maxWidth: 640, backgroundColor: '#fff', borderRadius: 12, padding: 18, elevation: 10 },
    xWrap: { position: 'absolute', right: 10, top: 10, padding: 6 },
    title: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
    fieldLabel: { fontWeight: '700', marginTop: 10 },
    fieldValue: { color: '#333', marginTop: 4 },
    actions: { marginTop: 14, flexDirection: 'row', justifyContent: 'flex-end' },
    primary: { backgroundColor: colors.primary || '#0a84ff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
    primaryText: { color: '#fff', fontWeight: '600' },
});

import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../theme';
import { Image } from 'react-native';

export default function ModalAlert({ visible, title, message, content = null, onClose, primaryText = 'Close', onConfirm, confirmText = 'OK', cancelText = 'Cancel', actions = null }) {
  const showConfirm = typeof onConfirm === 'function';
  const hasActions = Array.isArray(actions) && actions.length > 0;
  return (
    <Modal
      visible={!!visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <Pressable style={styles.xWrap} onPress={onClose} accessibilityLabel="Close dialog">
            <MaterialIcons name="close" size={20} color="#444" />
          </Pressable>

          <View style={styles.headerRow}>
            {content && content.avatarUrl ? (
              <Image source={{ uri: content.avatarUrl }} style={styles.headerAvatar} />
            ) : null}
            <View style={styles.headerText}>
              {title ? <Text style={styles.title}>{title}</Text> : null}
              {content && (content.position || content.title) ? <Text style={styles.subtitle}>{content.position || content.title}</Text> : null}
              {!content && message ? <Text style={styles.message}>{message}</Text> : null}
            </View>
          </View>

          {content && !content.position && !content.firstName && !content.email && message ? (
            <Text style={styles.message}>{message}</Text>
          ) : null}

          {content ? (
            <View style={styles.content}>
              {content.firstName || content.firstname ? (
                <View style={styles.contentRow}><Text style={styles.contentLabel}>First name:</Text><Text style={styles.contentValue}>{content.firstName || content.firstname}</Text></View>
              ) : null}
              {content.lastName || content.lastname ? (
                <View style={styles.contentRow}><Text style={styles.contentLabel}>Last name:</Text><Text style={styles.contentValue}>{content.lastName || content.lastname}</Text></View>
              ) : null}
              {content.position || content.title ? (
                <View style={styles.contentRow}><Text style={styles.contentLabel}>Position:</Text><Text style={styles.contentValue}>{content.position || content.title}</Text></View>
              ) : null}
              {content.email ? (
                <View style={styles.contentRow}><Text style={styles.contentLabel}>Email:</Text><Text style={styles.contentValue}>{content.email}</Text></View>
              ) : null}
              {content.phone ? (
                <View style={styles.contentRow}><Text style={styles.contentLabel}>Phone:</Text><Text style={styles.contentValue}>{content.phone}</Text></View>
              ) : null}
              {content.department ? (
                <View style={styles.contentRow}><Text style={styles.contentLabel}>Department:</Text><Text style={styles.contentValue}>{content.department}</Text></View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.actions}>
            {hasActions ? (
              <View style={styles.actionsColumn}>
                {(() => {
                  const primaryActions = actions.filter(a => a.style !== 'cancel' && a.style !== 'destructive');
                  const destructiveActions = actions.filter(a => a.style === 'destructive');
                  const cancelAction = actions.find(a => a.style === 'cancel');

                  return (
                    <>
                      {primaryActions.map((a, idx) => {
                        const key = `p-${idx}`;
                        const onPress = () => {
                          try { if (typeof a.onPress === 'function') a.onPress(); } catch (e) {}
                          try { if (typeof onClose === 'function') onClose(); } catch (e) {}
                        };
                        return (
                          <TouchableOpacity key={key} style={[styles.actionBtn, styles.primaryButton]} onPress={onPress} accessibilityLabel={a.text || 'Action'}>
                            <View style={styles.actionRow}>
                              {a.icon ? <MaterialIcons name={a.icon} size={18} color="#fff" style={styles.actionIcon} /> : null}
                              <Text style={styles.primaryText}>{a.text}</Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}

                      {destructiveActions.map((a, idx) => {
                        const key = `d-${idx}`;
                        const onPress = () => {
                          try { if (typeof a.onPress === 'function') a.onPress(); } catch (e) {}
                          try { if (typeof onClose === 'function') onClose(); } catch (e) {}
                        };
                        return (
                          <TouchableOpacity key={key} style={[styles.actionBtn, styles.destructiveButton]} onPress={onPress} accessibilityLabel={a.text || 'Delete'}>
                            <View style={styles.actionRow}>
                              {a.icon ? <MaterialIcons name={a.icon} size={18} color="#fff" style={styles.actionIcon} /> : null}
                              <Text style={styles.destructiveText}>{a.text}</Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}

                      {cancelAction ? (
                        <TouchableOpacity key="cancel" style={[styles.actionBtn, styles.cancelButton]} onPress={() => { try { if (typeof cancelAction.onPress === 'function') cancelAction.onPress(); } catch (e) {} try { if (typeof onClose === 'function') onClose(); } catch (e) {} }} accessibilityLabel={cancelAction.text || 'Cancel'}>
                          <View style={styles.actionRow}>
                            {cancelAction.icon ? <MaterialIcons name={cancelAction.icon} size={18} color="#333" style={styles.actionIcon} /> : null}
                            <Text style={styles.cancelText}>{cancelAction.text}</Text>
                          </View>
                        </TouchableOpacity>
                      ) : null}
                    </>
                  );
                })()}
              </View>
            ) : showConfirm ? (
              <>
                <TouchableOpacity style={styles.cancel} onPress={onClose} accessibilityLabel="Cancel">
                  <Text style={styles.cancelText}>{cancelText}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primary} onPress={onConfirm} accessibilityLabel="Confirm">
                  <Text style={styles.primaryText}>{confirmText}</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity style={styles.primary} onPress={onClose} accessibilityLabel="Close">
                <Text style={styles.primaryText}>{primaryText}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 520, backgroundColor: '#fff', borderRadius: 12, padding: 18, elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  xWrap: { position: 'absolute', right: 10, top: 10, padding: 6 },
  title: { fontSize: 18, fontWeight: '700', color: colors.black || '#222', marginBottom: 8, textAlign: 'left' },
  message: { color: '#444', fontSize: 14, marginBottom: 14 },
  content: { marginBottom: 12 },
  contentRow: { flexDirection: 'row', marginBottom: 6 },
  contentLabel: { fontWeight: '600', color: '#333', marginRight: 6 },
  contentValue: { color: '#444', flex: 1, flexWrap: 'wrap' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  actionsColumn: { width: '100%', marginTop: 8 },
  actionBtn: { paddingVertical: 12, borderRadius: 8, marginBottom: 8 },
  actionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  actionIcon: { marginRight: 10 },
  primaryButton: { backgroundColor: colors.primary || '#0a84ff' },
  primaryText: { color: '#fff', fontWeight: '600' },
  cancelButton: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd' },
  // Backwards-compatible aliases used by other modals/branches
  primary: { backgroundColor: colors.primary || '#0a84ff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  cancel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, marginRight: 8 },
  cancelText: { color: '#333', fontWeight: '600' },
  destructiveButton: { backgroundColor: '#ff3b30' },
  destructiveText: { color: '#fff', fontWeight: '600' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  headerAvatar: { width: 80, height: 80, borderRadius: 40, marginRight: 12 },
  headerText: { flex: 1 },
  subtitle: { color: '#666', fontSize: 13, marginTop: 2, flexWrap: 'wrap' },
});

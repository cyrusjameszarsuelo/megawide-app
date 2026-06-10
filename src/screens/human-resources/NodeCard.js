import React, { useEffect, useRef, useState, memo } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LongPressGestureHandler, State, TouchableOpacity } from 'react-native-gesture-handler';
import colors from '../../theme';
import ModalAlert from '../../components/ModalAlert';

const CARD_WIDTH = 190;
const CARD_HEIGHT = 230;

function NodeCard({
  node,
  onToggleExpand,
  onAdd,
  onEdit,
  onDelete,
  onLongPressStart,
  onLongPressEnd,
  highlighted,
  expanded,
  showToggle = true,
  onRegisterNodeView,
  onUnregisterNodeView,
  onNodeInteraction,
}) {
  const didLongPressRef = useRef(false);
  const cardRef = useRef(null);

  const enableLongPress = typeof onLongPressStart === 'function' || typeof onLongPressEnd === 'function';

  const onLongPressStateChange = (e) => {
    const { state, oldState, absoluteX, absoluteY } = e?.nativeEvent || {};
    if (state === State.ACTIVE) {
      didLongPressRef.current = true;
      if (onLongPressStart) onLongPressStart(node, { moveX: absoluteX, moveY: absoluteY });
    }

    if (oldState === State.ACTIVE && didLongPressRef.current) {
      didLongPressRef.current = false;
      if (onLongPressEnd) onLongPressEnd();
    }
  };

  const openDetails = () => {
    // Keep this a simple details popup by default.
    // (If CRUD handlers are provided, they can still be surfaced later if desired.)
    try {
      if (typeof onNodeInteraction === 'function') onNodeInteraction();
    } catch (e) {}
    setActions([]);
    setActionsVisible(true);
  };

  const [actionsVisible, setActionsVisible] = useState(false);
  const [actions, setActions] = useState([]);

  useEffect(() => {
    const view = cardRef.current;
    const id = node?.id;
    if (!view || id == null) return;
    if (typeof onRegisterNodeView === 'function') {
      try {
        onRegisterNodeView(id, view);
      } catch (e) {}
    }

    return () => {
      if (typeof onUnregisterNodeView === 'function') {
        try {
          onUnregisterNodeView(id, view);
        } catch (e) {}
      }
    };
  }, [node?.id, onRegisterNodeView, onUnregisterNodeView]);

  const body = (
    <View
      ref={cardRef}
      collapsable={false}
      style={[styles.container, highlighted ? styles.highlighted : null]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={openDetails}
        style={styles.touchFill}
      >
        <View style={styles.avatarWrap}>
          {node.avatarUrl ? (
            <Image source={{ uri: node.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>{(node.name || '?').charAt(0)}</Text>
            </View>
          )}
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={2} ellipsizeMode="tail">
            {node.name || '—'}
          </Text>
          <Text style={styles.title} numberOfLines={3} ellipsizeMode="tail">
            {node.title || ''}
          </Text>
        </View>

        <View style={styles.controlsRow}>
          {showToggle ? (
            <TouchableOpacity
              onPress={() => {
                try {
                  if (typeof onNodeInteraction === 'function') onNodeInteraction();
                } catch (e) {}
                if (onToggleExpand) onToggleExpand(node.id);
              }}
              style={styles.controlButton}
              accessibilityRole="button"
              accessibilityLabel={expanded ? 'Collapse node' : 'Expand node'}
            >
              <Text style={styles.controlIcon}>{expanded ? '−' : '＋'}</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.controlSpacer} />
          )}
        </View>
      </TouchableOpacity>

      <ModalAlert
        visible={actionsVisible}
        title={node?.name || 'Node'}
        message={null}
        content={{
          avatarUrl: node?.avatarUrl || node?.image || undefined,
          firstName: node?.metadata?.firstname || node?.metadata?.first_name || undefined,
          lastName: node?.metadata?.lastname || node?.metadata?.last_name || undefined,
          position: node?.title || undefined,
          email: node?.metadata?.email || node?.metadata?.work_email || node?.metadata?.email_address || undefined,
          phone: node?.metadata?.phone || node?.metadata?.mobile || undefined,
          department: node?.metadata?.department || node?.metadata?.dept || undefined,
        }}
        actions={actions}
        onClose={() => setActionsVisible(false)}
      />
    </View>
  );

  if (!enableLongPress) return body;

  return (
    <LongPressGestureHandler minDurationMs={220} onHandlerStateChange={onLongPressStateChange}>
      {body}
    </LongPressGestureHandler>
  );
}

export default memo(NodeCard, (prev, next) => {
  return (
    prev.node === next.node &&
    prev.highlighted === next.highlighted &&
    prev.expanded === next.expanded &&
    prev.showToggle === next.showToggle &&
    prev.onRegisterNodeView === next.onRegisterNodeView &&
    prev.onUnregisterNodeView === next.onUnregisterNodeView &&
    prev.onToggleExpand === next.onToggleExpand &&
    prev.onAdd === next.onAdd &&
    prev.onEdit === next.onEdit &&
    prev.onDelete === next.onDelete &&
    prev.onLongPressStart === next.onLongPressStart &&
    prev.onLongPressEnd === next.onLongPressEnd
  );
});

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: '#ffffff',
    borderRadius: 26,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eef0f3',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  touchFill: { flex: 1, width: '100%', alignItems: 'center' },
  highlighted: {
    borderColor: '#e65b4d',
    shadowOpacity: 0.14,
  },
  avatarWrap: { marginTop: 2, marginBottom: 12 },
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#e5e7eb' },
  avatarPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { color: '#111827', fontWeight: '700', fontSize: 24 },

  info: { alignItems: 'center', paddingHorizontal: 6, flex: 1 },
  name: { fontWeight: '700', color: '#111827', fontSize: 16, textAlign: 'center', lineHeight: 20 },
  title: { color: '#6b7280', fontSize: 12, textAlign: 'center', lineHeight: 16, marginTop: 8 },

  controlsRow: {
    width: '100%',
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlSpacer: { width: 34, height: 34 },
  controlIcon: { color: '#111827', fontWeight: '700', fontSize: 16 },
});

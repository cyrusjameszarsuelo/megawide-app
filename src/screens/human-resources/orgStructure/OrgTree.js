import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import NodeCard from '../NodeCard';

function OrgTree({
  node,
  expandedIds,
  selectedNodeId,
  dropTargetId,
  onToggleExpand,
  onRegisterNodeView,
  onUnregisterNodeView,
  onNodeInteraction,
  onAddChild,
  onEdit,
  onDelete,
  onLongPressStart,
  onLongPressEnd,
}) {
  if (!node) return null;

  const hasChildren = !!(node.children && node.children.length > 0);
  const isExpanded = expandedIds?.has(node.id);

  return (
    <View key={node.id} style={styles.nodeWrap}>
      <View style={styles.nodeCardWrap}>
        <NodeCard
          node={node}
          showToggle={hasChildren}
          onToggleExpand={hasChildren ? onToggleExpand : undefined}
          onAdd={onAddChild}
          expanded={isExpanded}
          onEdit={onEdit}
          onDelete={onDelete}
          onLongPressStart={onLongPressStart}
          onLongPressEnd={onLongPressEnd}
          highlighted={selectedNodeId === node.id || dropTargetId === node.id}
          onRegisterNodeView={onRegisterNodeView}
          onUnregisterNodeView={onUnregisterNodeView}
          onNodeInteraction={onNodeInteraction}
        />
      </View>

      {hasChildren && isExpanded ? (
        <>
          <View style={styles.parentToChildrenConnector} />
          <View style={styles.childrenRowWrap}>
            <View style={styles.childrenRail} />
            <View style={styles.childrenRow}>
              {node.children.map((child) => (
                <View key={child.id} style={styles.childCol}>
                  <View style={styles.childBranch} />
                  <OrgTree
                    node={child}
                    expandedIds={expandedIds}
                    selectedNodeId={selectedNodeId}
                    dropTargetId={dropTargetId}
                    onToggleExpand={onToggleExpand}
                    onRegisterNodeView={onRegisterNodeView}
                    onUnregisterNodeView={onUnregisterNodeView}
                    onNodeInteraction={onNodeInteraction}
                    onAddChild={onAddChild}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onLongPressStart={onLongPressStart}
                    onLongPressEnd={onLongPressEnd}
                  />
                </View>
              ))}
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}

export default memo(OrgTree);

const styles = StyleSheet.create({
  // Top-to-bottom org layout (children render below the parent)
  nodeWrap: { alignItems: 'center', marginVertical: 14 },
  nodeCardWrap: { alignItems: 'center' },

  // connector styling (vertical)
  parentToChildrenConnector: {
    width: 2,
    height: 18,
    backgroundColor: '#9aa0a6',
    borderRadius: 1,
    marginTop: 6,
    marginBottom: 0,
    opacity: 0.95,
  },

  // children row under parent
  childrenRowWrap: {
    position: 'relative',
    alignSelf: 'center',
    paddingTop: 10,
  },
  // horizontal rail that connects all child branches
  childrenRail: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 10,
    height: 2,
    backgroundColor: '#9aa0a6',
    borderRadius: 1,
    opacity: 0.95,
  },
  childrenRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 18,
    paddingHorizontal: 8,
    flexWrap: 'nowrap',
  },
  childCol: { alignItems: 'center' },
  // vertical branch from the rail down to the child node
  childBranch: {
    width: 2,
    height: 18,
    backgroundColor: '#9aa0a6',
    borderRadius: 1,
    opacity: 0.95,
    marginBottom: 6,
  },
});

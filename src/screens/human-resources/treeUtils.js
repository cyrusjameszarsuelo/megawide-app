// Small tree utilities that operate on flat lists and build a nested tree

export function buildTreeFromFlat(flat = []) {
  if (!Array.isArray(flat)) return null;

  const map = new Map();
  for (const n of flat) {
    if (!n) continue;
    map.set(n.id, { ...n, children: [] });
  }

  // Link children to parents when possible
  for (const node of map.values()) {
    if (node.parentId == null) continue;
    const parent = map.get(node.parentId);
    if (parent) parent.children.push(node);
  }

  // Roots are nodes with no parentId OR missing parent reference (orphan)
  const roots = Array.from(map.values()).filter(n => n.parentId == null || !map.has(n.parentId));
  if (roots.length === 0) return null;
  if (roots.length === 1) return roots[0];

  // Stable-ish ordering: keep original insertion order by iterating map values
  const orderedRoots = Array.from(map.values()).filter(n => roots.includes(n));
  return { id: '__root__', name: 'Organization', title: '', children: orderedRoots };
}

export function insertNode(flat, node) {
  const copy = [...flat, node];
  return copy;
}

export function updateNode(flat, node) {
  return flat.map(n => (n.id === node.id ? { ...n, ...node } : n));
}

export function deleteNode(flat, id) {
  // remove node and descendants
  const map = new Map(flat.map(n => [n.id, { ...n }]));
  const toDelete = new Set();
  const collect = x => {
    toDelete.add(x);
    for (const n of map.values()) {
      if (n.parentId === x) collect(n.id);
    }
  };
  collect(id);
  return flat.filter(n => !toDelete.has(n.id));
}

export function moveNode(flat, id, newParentId, index = 0) {
  // simple reparent in flat list
  return flat.map(n => (n.id === id ? { ...n, parentId: newParentId } : n));
}

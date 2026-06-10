import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  RefreshControl,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import api from '../../services/api';
import * as FSApi from '../../api/functional_structure';
import { API_URL } from '../../config';
import { useAuth } from '../../contexts/AuthContext';
import { useRefresh } from '../../contexts/RefreshContext';
import { runQuery, addSyncQueueEntry } from '../../services/db';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { FlatList } from 'react-native';
import FunctionalStructureSearch from '../../components/human-resources/FunctionalStructureSearch';
import FunctionalDropdownItem from '../../components/human-resources/FunctionalDropdownItem';
import LoadingError from '../../components/LoadingError';
import colors from '../../theme';
import ModalAlert from '../../components/ModalAlert';
import AppButton from '../../components/AppButton';
import { gothamForWeight } from '../../utils/fonts';
import ManageFunction from './ManageFunction';

export default function FunctionalStructure({ navigation }) {
  const normalize = (raw) => {
    return (raw || []).map((f) => ({
      id: `f${f.id}`,
      name: f.label || f.name || f.function || '',
      // map possible top-level description fields from API
      description: f.description || f.desc || f.note || f.summary || '',
      // children map from subfunction
      children: (f.subfunction || f.subfunctions || []).map((c, ci) => {
        const rawDesc = Array.isArray(c.description) ? c.description : Array.isArray(c.descriptions) ? c.descriptions : [];
        const subchildren = (rawDesc || []).map((s, si) => ({
          // preserve existing fields but ensure `label` is present for UI
          ...s,
          descriptionId: s.descriptionId || s.id || s.paramId || s.description_id || null,
          label: s.label || s.description || s.text || s.param || s.param_value || ''
        }));
        return ({
          id: `f${f.id}c${c.subfunction_id ?? c.id ?? ci}`,
          name: c.label || c.subfunction || c.name || '',
          description: subchildren.length > 0 ? subchildren[0].label : (c.description || c.desc || ''),
          subchildren,
        });
      }),
    }));
  };

  const [functionsList, setFunctionsList] = useState([]);
  const { token } = useAuth();
  const { isRefreshing, refresh } = useRefresh();
  const [listRefreshing, setListRefreshing] = useState(false);
  const [lastCacheTs, setLastCacheTs] = useState(null);

  // Extracted loader so it can be reused for pull-to-refresh
  async function loadData(mounted = true) {
    try {
      const cached = await runQuery(`SELECT payload, updated_at FROM cached_resources WHERE key = ?`, ['function_positions']);
      if (mounted && cached && cached.length) {
        try {
          const json = JSON.parse(cached[0].payload);
          setFunctionsList(normalize(json));
          setLastCacheTs(cached[0].updated_at || null);
        } catch (e) {
          // ignore parse error
        }
      }

      const net = await NetInfo.fetch();
      if (net.isConnected) {
        if (!token) {
          try { navigation.replace('Login'); } catch (e) { }
          return;
        }
        try {
          console.log('Fetching function positions from API...', { url: `${API_URL}/api/function-positions/nested`, hasToken: !!token });
          const res = await api.get('/api/function-positions/nested');
          console.log('FunctionalStructure API response', res);
          let items = [];
          if (Array.isArray(res)) items = res;
          else if (res && Array.isArray(res.data)) items = res.data;
          else if (res && Array.isArray(res.rows)) items = res.rows;
          else if (res && Array.isArray(res.items)) items = res.items;

          if (items.length) {
            const now = Date.now();
            await runQuery(`INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`, ['function_positions', JSON.stringify(items), now]);
                if (mounted) {
                  // If we have a locally saved order override, apply it
                  try {
                    const orderRows = await runQuery(`SELECT payload FROM cached_resources WHERE key = ?`, ['function_positions_order']);
                    let ordered = items;
                    if (orderRows && orderRows.length) {
                      const payload = orderRows[0].payload;
                      const parsed = JSON.parse(payload || '[]');
                      if (Array.isArray(parsed) && parsed.length) {
                        // reorder `items` (which are raw API objects) according to parsed numeric ids
                        const indexMap = new Map(parsed.map((id, idx) => [Number(id), idx]));
                        ordered = items.slice().sort((a, b) => {
                          const ai = indexMap.has(Number(a.id)) ? indexMap.get(Number(a.id)) : Number.MAX_SAFE_INTEGER;
                          const bi = indexMap.has(Number(b.id)) ? indexMap.get(Number(b.id)) : Number.MAX_SAFE_INTEGER;
                          return ai - bi;
                        });
                      }
                    }
                    // Apply per-parent child-order overrides and per-child description-order overrides
                    for (const p of ordered) {
                      try {
                        const parentNum = Number(p.id);
                        const childOrderRows = await runQuery(`SELECT payload FROM cached_resources WHERE key = ?`, [`function_subfunctions_order:${parentNum}`]);
                        if (childOrderRows && childOrderRows.length) {
                          const childParsed = JSON.parse(childOrderRows[0].payload || '[]');
                          if (Array.isArray(childParsed) && childParsed.length && Array.isArray(p.subfunction)) {
                            const childIndex = new Map(childParsed.map((id, idx) => [Number(id), idx]));
                            p.subfunction = p.subfunction.slice().sort((a, b) => {
                              const ai = childIndex.has(Number(a.subfunction_id)) ? childIndex.get(Number(a.subfunction_id)) : Number.MAX_SAFE_INTEGER;
                              const bi = childIndex.has(Number(b.subfunction_id)) ? childIndex.get(Number(b.subfunction_id)) : Number.MAX_SAFE_INTEGER;
                              return ai - bi;
                            });
                          }
                        }

                        // For each child, apply description order override
                        if (Array.isArray(p.subfunction)) {
                          for (const ch of p.subfunction) {
                            try {
                              const childNum = Number(ch.subfunction_id || ch.id);
                              const descRows = await runQuery(`SELECT payload FROM cached_resources WHERE key = ?`, [`function_descriptions_order:${childNum}`]);
                              if (descRows && descRows.length && Array.isArray(ch.description)) {
                                const descParsed = JSON.parse(descRows[0].payload || '[]');
                                if (Array.isArray(descParsed) && descParsed.length) {
                                  const descIndex = new Map(descParsed.map((id, idx) => [Number(id), idx]));
                                  ch.description = ch.description.slice().sort((a, b) => {
                                    const aid = Number(a.descriptionId || a.paramId || a.id || -1);
                                    const bid = Number(b.descriptionId || b.paramId || b.id || -1);
                                    const ai = descIndex.has(aid) ? descIndex.get(aid) : Number.MAX_SAFE_INTEGER;
                                    const bi = descIndex.has(bid) ? descIndex.get(bid) : Number.MAX_SAFE_INTEGER;
                                    return ai - bi;
                                  });
                                }
                              }
                            } catch (e) {
                              // ignore per-child reorder errors
                            }
                          }
                        }
                      } catch (e) {
                        // ignore per-parent reorder errors
                      }
                    }
                    setFunctionsList(normalize(ordered));
                    setLastCacheTs(now);
                  } catch (e) {
                    setFunctionsList(normalize(items));
                    setLastCacheTs(now);
                  }
                }
          } else {
            console.warn('function-positions returned empty or unexpected shape', res);
          }
        } catch (e) {
          console.warn('Failed to refresh function positions', e);
        }
      }
    } catch (e) {
      console.warn('Failed loading functional structure data', e);
    }
  }

  useEffect(() => {
    let mounted = true;
    loadData(mounted);
    return () => { mounted = false; };
  }, [token]);

  // Reload data whenever this screen comes into focus (e.g., after saving edits)
  useFocusEffect(
    React.useCallback(() => {
      let mounted = true;
      (async () => {
        try { await loadData(mounted); } catch (e) { /* ignore */ }
      })();
      return () => { mounted = false; };
    }, [token])
  );

  // Sync a local list refresh state with the global refresh to avoid visual glitches
  useEffect(() => {
    setListRefreshing(Boolean(isRefreshing));
  }, [isRefreshing]);
  const [openLevel0ItemId, setOpenLevel0ItemId] = useState(null);
  const [openLevel0Items, setOpenLevel0Items] = useState(new Set());
  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [searchTargetId, setSearchTargetId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  const flatListRef = useRef(null);
  const mainScrollYRef = useRef(0);
  const itemRefs = useRef({});
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: '', message: '' });
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({ title: '', message: '', onConfirm: null, onCancel: null, confirmText: 'Save order', cancelText: 'Cancel' });
  const parentDragRef = useRef(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editInitial, setEditInitial] = useState(null);
  const [editParentId, setEditParentId] = useState(null);

  // no sample data effect — relies on cached DB and remote API

  const reorderChildrenApi = (parentId, childIds) => {
    return (async () => {
      // parentId like 'f3' -> numeric
      const parentNum = (String(parentId).match(/^f(\d+)/) || [null, null])[1];
      const ordered_ids = (childIds || []).map((cid) => {
        const s = String(cid);
        const m = s.match(/c(\d+)$/) || s.match(/f\d+c(\d+)/) || s.match(/(\d+)$/);
        return m ? parseInt(m[1], 10) : null;
      }).filter(n => n !== null && !Number.isNaN(n));

      const net = await NetInfo.fetch();
      if (net.isConnected) {
        try {
          const res = await FSApi.reorderSubfunctions(Number(parentNum), ordered_ids);
          // if API returns nested data for parent, refresh the whole list to keep in sync
          try {
            const fresh = await FSApi.getFunctionalStructure();
            if (Array.isArray(fresh)) setFunctionsList(normalize(fresh));
            else if (fresh && Array.isArray(fresh.data)) setFunctionsList(normalize(fresh.data));
          } catch (e) {
            // ignore refresh errors
          }
          return res;
        } catch (e) {
          throw e;
        }
      }

      // Offline: queue the action and persist local override
      const payload = { parent_id: Number(parentNum), ordered_ids };
      await addSyncQueueEntry('reorder_subfunctions', 'reorder', payload);
      const now = Date.now();
      await runQuery(`INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`, [`function_subfunctions_order:${parentNum}`, JSON.stringify(ordered_ids), now]);
      return { queued: true };
    })();
  };

  const handleReorderChildren = async (parentId, newChildren) => {
    const prev = functionsList.slice();
    setFunctionsList((cur) => cur.map((f) => (f.id === parentId ? { ...f, children: newChildren } : f)));
    const ids = newChildren.map((c) => c.id);

    setConfirmConfig({
      title: 'Save Order?',
      message: 'Save the new order for this item and update it for all users? This will persist the current ordering. Continue?',
      confirmText: 'Save order',
      cancelText: 'Cancel',
      onCancel: () => {
        setFunctionsList(prev);
        setConfirmVisible(false);
      },
      onConfirm: async () => {
        try {
          await reorderChildrenApi(parentId, ids);
          setModalConfig({ title: 'Saved', message: 'Subfunction order persisted' });
          setModalVisible(true);
        } catch (err) {
          setFunctionsList(prev);
          setModalConfig({ title: 'Error', message: 'Failed to save child order. Reverted.' });
          setModalVisible(true);
        } finally {
          setConfirmVisible(false);
        }
      },
    });
    setConfirmVisible(true);
  };

  const reorderSubchildrenApi = (parentId, childId, subIds) => {
    return (async () => {
      // childId like 'f3c7' or similar - use child numeric as parent for descriptions
      const childNumMatch = String(childId).match(/c(\d+)$/) || String(childId).match(/f\d+c(\d+)/) || String(childId).match(/(\d+)$/);
      const childNum = childNumMatch ? parseInt(childNumMatch[1], 10) : null;
      const ordered_ids = (subIds || []).map((s) => {
        if (!s) return null;
        if (typeof s === 'object') return s.descriptionId || s.paramId || (s.id || null);
        const ss = String(s);
        const m = ss.match(/(\d+)$/);
        return m ? parseInt(m[1], 10) : null;
      }).filter(n => n !== null && !Number.isNaN(n));

      const net = await NetInfo.fetch();
      if (net.isConnected) {
        try {
          const res = await FSApi.reorderDescriptions(childNum, ordered_ids);
          try {
            const fresh = await FSApi.getFunctionalStructure();
            if (Array.isArray(fresh)) setFunctionsList(normalize(fresh));
            else if (fresh && Array.isArray(fresh.data)) setFunctionsList(normalize(fresh.data));
          } catch (e) {}
          return res;
        } catch (e) { throw e; }
      }

      // Offline: queue and persist local override for this child
      const payload = { parent_id: childNum, ordered_ids };
      await addSyncQueueEntry('reorder_descriptions', 'reorder', payload);
      const now = Date.now();
      await runQuery(`INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`, [`function_descriptions_order:${childNum}`, JSON.stringify(ordered_ids), now]);
      return { queued: true };
    })();
  };

  const handleReorderSubchildren = async (parentId, childId, newSubchildren) => {
    const prev = functionsList.slice();
    setFunctionsList((cur) => cur.map((f) => {
      if (f.id !== parentId) return f;
      return {
        ...f,
        children: f.children.map((ch) => (ch.id === childId ? { ...ch, subchildren: newSubchildren } : ch)),
      };
    }));

    const ids = newSubchildren.map((s) => s.descriptionId || s.paramId || s.id || null).filter(Boolean);

    setConfirmConfig({
      title: 'Save Order?',
      message: 'Save the new order for this item and update it for all users? This will persist the current ordering. Continue?',
      confirmText: 'Save order',
      cancelText: 'Cancel',
      onCancel: () => {
        setFunctionsList(prev);
        setConfirmVisible(false);
      },
      onConfirm: async () => {
        try {
          await reorderSubchildrenApi(parentId, childId, ids);
          setModalConfig({ title: 'Saved', message: 'Description order persisted' });
          setModalVisible(true);
        } catch (err) {
          setFunctionsList(prev);
          setModalConfig({ title: 'Error', message: 'Failed to save subfunction order. Reverted.' });
          setModalVisible(true);
        } finally {
          setConfirmVisible(false);
        }
      },
    });
    setConfirmVisible(true);
  };

  // Helpers for local CRUD operations and persistence
  const _extractNum = (id) => {
    if (!id) return null;
    const s = String(id);
    const m = s.match(/(\d+)$/);
    return m ? parseInt(m[1], 10) : null;
  };

  const _denormalizeForCache = (list) => {
    // convert normalized functionsList back to a raw-ish API shape for caching
    return (list || []).map((f) => {
      const fid = _extractNum(f.id) || Math.floor(Date.now() * (Math.random() + 0.1));
      return {
        id: fid,
        label: f.name,
        description: f.description || '',
        subfunction: (f.children || []).map((c) => ({
          subfunction_id: _extractNum(c.id) || Math.floor(Date.now() * (Math.random() + 0.2)),
          label: c.name,
          description: c.subchildren || [],
        })),
      };
    });
  };

  const _persistFunctionsList = async (list) => {
    try {
      const raw = _denormalizeForCache(list);
      const now = Date.now();
      await runQuery(`INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`, ['function_positions', JSON.stringify(raw), now]);
      setLastCacheTs(now);
    } catch (e) {
      console.warn('Failed to persist function positions cache', e);
    }
  };

  const handleEditSubmit = async (payload) => {
    try {
      // payload: { id?, name, description?, parentId? }
      const isUpdate = !!payload.id;
      const net = await NetInfo.fetch();

      if (isUpdate) {
        // Update either top-level function or a child (subfunction)
        const cur = functionsList.slice();
        // compute next list
        const next = cur.map((f) => {
          // if updating a parent
          if (f.id === payload.id) return { ...f, name: payload.name || f.name, description: payload.description || f.description };
          // update child if found
          return { ...f, children: (f.children || []).map((ch) => (ch.id === payload.id ? { ...ch, name: payload.name || ch.name, description: payload.description || ch.description } : ch)) };
        });

        setFunctionsList(next);
        await _persistFunctionsList(next);

        if (net.isConnected) {
          try {
            // Determine parent function to send full payload
            const parent = next.find((f) => f.id === payload.id || (f.children || []).some((c) => c.id === payload.id));
            if (parent) {
              const funcPayload = {
                functionId: _extractNum(parent.id),
                function: parent.name,
                subfunctions: (parent.children || []).map((ch) => ({
                  id: _extractNum(ch.id),
                  subfunction: ch.name,
                  descriptions: (ch.subchildren || []).map((s) => ({ id: _extractNum(s.descriptionId || s.id), description: s.label || s.description || s.description || '' })),
                })),
              };
              await FSApi.manageFunction(funcPayload);
              const fresh = await FSApi.getFunctionalStructure();
              if (Array.isArray(fresh)) setFunctionsList(normalize(fresh));
              else if (fresh && Array.isArray(fresh.data)) setFunctionsList(normalize(fresh.data));
            }
          } catch (e) {
            // if API fails, we keep optimistic local change and queue for sync
            try { await addSyncQueueEntry('function_position_update', 'update', payload); } catch (ee) {}
          }
        } else {
          try { await addSyncQueueEntry('function_position_update', 'update', payload); } catch (e) {}
        }
      } else {
        // create
        const cur = functionsList.slice();
        if (payload.parentId) {
          // add as child to parent
          const parentId = payload.parentId;
          const newChildId = `f${Date.now()}c${Math.floor(Math.random() * 9999)}`;
          const newChild = { id: newChildId, name: payload.name || 'New subfunction', description: payload.description || '', subchildren: [] };
          const next = cur.map((f) => (f.id === parentId ? { ...f, children: (f.children || []).concat([newChild]) } : f));
          setFunctionsList(next);
          await _persistFunctionsList(next);

          if (net.isConnected) {
            try {
              const parent = next.find((f) => f.id === parentId);
              if (parent) {
                const funcPayload = {
                  functionId: _extractNum(parent.id),
                  function: parent.name,
                  subfunctions: (parent.children || []).map((ch) => ({ id: _extractNum(ch.id), subfunction: ch.name, descriptions: (ch.subchildren || []).map((s) => ({ id: _extractNum(s.descriptionId || s.id), description: s.label || s.description || '' })) })),
                };
                await FSApi.manageFunction(funcPayload);
                const fresh = await FSApi.getFunctionalStructure();
                if (Array.isArray(fresh)) setFunctionsList(normalize(fresh));
                else if (fresh && Array.isArray(fresh.data)) setFunctionsList(normalize(fresh.data));
              }
            } catch (e) {
              try { await addSyncQueueEntry('function_position_create', 'create', { parentId: _extractNum(parentId), label: payload.name, description: payload.description }); } catch (ee) {}
            }
          } else {
            try { await addSyncQueueEntry('function_position_create', 'create', { parentId: _extractNum(parentId), label: payload.name, description: payload.description }); } catch (e) {}
          }
        } else {
          // top-level
          const newId = `f_local_${Date.now()}`;
          const newItem = { id: newId, name: payload.name || 'New function', description: payload.description || '', children: [] };
          const next = (cur || []).concat([newItem]);
          setFunctionsList(next);
          await _persistFunctionsList(next);

          if (net.isConnected) {
            try {
              await FSApi.manageFunction({ function: payload.name, subfunctions: [] });
              const fresh = await FSApi.getFunctionalStructure();
              if (Array.isArray(fresh)) setFunctionsList(normalize(fresh));
              else if (fresh && Array.isArray(fresh.data)) setFunctionsList(normalize(fresh.data));
            } catch (e) {
              try { await addSyncQueueEntry('function_position_create', 'create', { label: payload.name, description: payload.description }); } catch (ee) {}
            }
          } else {
            try { await addSyncQueueEntry('function_position_create', 'create', { label: payload.name, description: payload.description }); } catch (e) {}
          }
        }
      }
    } catch (e) {
      console.warn('handleEditSubmit failed', e);
    } finally {
      setEditModalVisible(false);
      setEditInitial(null);
      setEditParentId(null);
    }
  };

  const handleDelete = (item) => {
    setConfirmConfig({
      title: 'Delete?',
      message: `Delete "${item.name || item.label}" and all its subitems? This cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onCancel: () => { setConfirmVisible(false); },
      onConfirm: async () => {
        try {
          const net = await NetInfo.fetch();
          // optimistic local removal
          setFunctionsList((cur) => {
            const next = (cur || []).filter((f) => f.id !== item.id);
            _persistFunctionsList(next);
            return next;
          });

          if (net.isConnected) {
            try {
              await FSApi.deleteFunction({ type: item.id && String(item.id).includes('c') ? 'subfunction' : 'function', id: _extractNum(item.id) });
              const fresh = await FSApi.getFunctionalStructure();
              if (Array.isArray(fresh)) setFunctionsList(normalize(fresh));
              else if (fresh && Array.isArray(fresh.data)) setFunctionsList(normalize(fresh.data));
              setModalConfig({ title: 'Deleted', message: 'Item removed.' });
              setModalVisible(true);
            } catch (e) {
              // queue if delete failed
              try { await addSyncQueueEntry('function_position_delete', 'delete', { id: _extractNum(item.id) }); } catch (ee) {}
              setModalConfig({ title: 'Deleted', message: 'Item removed locally. Will sync later.' });
              setModalVisible(true);
            }
          } else {
            try { await addSyncQueueEntry('function_position_delete', 'delete', { id: _extractNum(item.id) }); } catch (e) {}
            setModalConfig({ title: 'Deleted', message: 'Item removed locally. Will sync later.' });
            setModalVisible(true);
          }
        } catch (e) {
          setModalConfig({ title: 'Error', message: 'Failed to delete item.' });
          setModalVisible(true);
        } finally {
          setConfirmVisible(false);
        }
      },
    });
    setConfirmVisible(true);
  };

  const onToggleLevel0 = (id) => {
    if (isAllExpanded) {
      const copy = new Set(openLevel0Items);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      setOpenLevel0Items(copy);
    } else {
      setOpenLevel0ItemId((prev) => (prev === id ? null : id));
    }
  };

  const toggleExpandAll = () => {
    if (!isAllExpanded) {
      // open all
      const s = new Set(functionsList.map((f) => f.id));
      setOpenLevel0Items(s);
      setIsAllExpanded(true);
      setOpenLevel0ItemId(null);
    } else {
      // collapse all
      setOpenLevel0Items(new Set());
      setIsAllExpanded(false);
      setOpenLevel0ItemId(null);
    }
  };

  const reorderFunctions = async (ids) => {
    // Convert ids like 'f3' to numeric ids expected by backend
    const ordered_ids = ids
      .map((id) => {
        const s = String(id);
        const m = s.match(/^f(\d+)$/);
        if (m) return parseInt(m[1], 10);
        const m2 = s.match(/^f(\d+)/);
        if (m2) return parseInt(m2[1], 10);
        const n = parseInt(s, 10);
        return Number.isNaN(n) ? null : n;
      })
      .filter((n) => n !== null && !Number.isNaN(n));

    const net = await NetInfo.fetch();
    if (net.isConnected) {
      try {
        const res = await FSApi.reorderFunctions(ordered_ids);
        try {
          const fresh = await FSApi.getFunctionalStructure();
          if (Array.isArray(fresh)) setFunctionsList(normalize(fresh));
          else if (fresh && Array.isArray(fresh.data)) setFunctionsList(normalize(fresh.data));
        } catch (e) {}
        return res;
      } catch (e) {
        throw e;
      }
    }

    // Offline: queue the reorder request for syncService to push later
    try {
      await addSyncQueueEntry('reorder_functions', 'reorder', { ordered_ids });
      // persist order override locally so offline restarts keep the new order
      const now = Date.now();
      await runQuery(`INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`, ['function_positions_order', JSON.stringify(ordered_ids), now]);
      return { queued: true };
    } catch (e) {
      throw e;
    }
  };

  const handleDragEnd = ({ data }) => {
    const prev = functionsList.slice();
    setFunctionsList(data); // optimistic update
    const ids = data.map((d) => d.id);
    parentDragRef.current = true;

    setConfirmConfig({
      title: 'Save Function Order?',
      message: 'Save the new function order for all users? This will update the top-level function order. Continue?',
      confirmText: 'Save order',
      cancelText: 'Cancel',
      onCancel: () => {
        setFunctionsList(prev);
        parentDragRef.current = false;
        setConfirmVisible(false);
      },
      onConfirm: async () => {
        try {
          await reorderFunctions(ids);
          setModalConfig({ title: 'Saved', message: 'Order persisted' });
          setModalVisible(true);
        } catch (err) {
          setFunctionsList(prev);
          setModalConfig({ title: 'Error', message: 'Failed to save order. Reverted.' });
          setModalVisible(true);
        } finally {
          parentDragRef.current = false;
          setConfirmVisible(false);
        }
      },
    });
    setConfirmVisible(true);
  };

  const onSelectSuggestion = (item) => {
    // item: { type: 'parent'|'child', id, parentId?, name }
    setSearchTerm(item.name || '');
    setSearchTargetId(item.id);
    // open parent
    const parentId = item.type === 'child' ? item.parentId : item.id;
    if (isAllExpanded) {
      const copy = new Set(openLevel0Items);
      copy.add(parentId);
      setOpenLevel0Items(copy);
    } else {
      setOpenLevel0ItemId(parentId);
    }

    // wait then scroll to parent
    setTimeout(() => {
      const index = functionsList.findIndex((f) => f.id === parentId);
      if (index >= 0 && flatListRef.current && flatListRef.current.scrollToIndex) {
        flatListRef.current.scrollToIndex({ index, animated: true, viewPosition: 0.2 });
      }
    }, 220);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchTargetId(null);
    setIsAllExpanded(false);
    setOpenLevel0Items(new Set());
    setOpenLevel0ItemId(null);
  };

  const renderItem = ({ item, index, drag, isActive }) => {
    const isOpen = isAllExpanded ? openLevel0Items.has(item.id) : openLevel0ItemId === item.id;
    return (
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, paddingHorizontal: 4 }}>
          <FunctionalDropdownItem
            data={item}
            isOpen={isOpen}
            onToggle={onToggleLevel0}
            level={0}
            onRef={(r) => (itemRefs.current[item.id] = r)}
            searchTargetId={searchTargetId}
            drag={drag}
            isActive={isActive}
            onReorderChildren={handleReorderChildren}
            onReorderSubchildren={handleReorderSubchildren}
            onEdit={(d) => { setEditInitial(d); setEditParentId(null); setEditModalVisible(true); }}
            onDelete={(d) => { handleDelete(d); }}
            mainListRef={flatListRef}
            mainScrollYRef={mainScrollYRef}
          />
        </View>
      </View>
    );
  };

  if (loading) return <LoadingError message="Loading..." />;

  return (
    <View style={styles.container}>

      {/* Actions row - kept visually separate from header text to preserve original layout */}
      <View style={styles.actionsRowBelowHeader}>
        <AppButton
          title="Add"
          onPress={() => { setEditInitial(null); setEditParentId(null); setEditModalVisible(true); }}
          accessibilityLabel="Add function"
          variant="solid"
          size="small"
          icon={{ family: 'MaterialIcons', name: 'add' }}
          colorScheme="primary"
        />
        <AppButton
          title={isAllExpanded ? 'Collapse All' : 'Expand All'}
          onPress={toggleExpandAll}
          accessibilityLabel="Expand or collapse all"
          variant="solid"
          size="small"
          icon={{ family: 'MaterialIcons', name: isAllExpanded ? 'expand-less' : 'expand-more' }}
          colorScheme="black"
          iconPosition="left"
          style={{ marginLeft: 8 }}
        />
      </View>

      <FunctionalStructureSearch
        functionsList={functionsList}
        onSelectSuggestion={onSelectSuggestion}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onClear={clearSearch}
      />


      <DraggableFlatList
        ref={flatListRef}
        data={functionsList}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        onDragBegin={() => { parentDragRef.current = true; }}
        onDragEnd={handleDragEnd}
        style={{ flex: 1 }}
        containerStyle={{ flex: 1 }}
        nestedScrollEnabled={true}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={(e) => { mainScrollYRef.current = e.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
        refreshControl={(
          <RefreshControl
            refreshing={listRefreshing}
            onRefresh={async () => {
              setListRefreshing(true);
              try {
                await loadData(true);
              } catch (e) {
                console.warn('loadData during onRefresh failed', e);
              } finally {
                setListRefreshing(false);
              }
              // trigger global refresh in background
              try { refresh(); } catch (e) { }
            }}
            colors={[colors.primary || '#007AFF']}
            tintColor={colors.primary || '#007AFF'}
            progressViewOffset={Platform.OS === 'android' ? 100 : 0}
          />
        )}
        contentContainerStyle={styles.listContainer}

        listKey="functional-main"
      />
      <ManageFunction
        visible={editModalVisible}
        initial={editInitial}
        parentId={editParentId}
        onClose={() => { setEditModalVisible(false); setEditInitial(null); setEditParentId(null); }}
        onSaved={async (payload, result) => {
          try { await loadData(true); } catch (e) {}
          // show success modal if save reached server
          try {
            if (result && result.saved) {
              setModalConfig({ title: 'Saved', message: 'Function successfully updated.' });
              setModalVisible(true);
            }
          } catch (e) {}
          // attempt to open the parent and first new subfunction for visibility
          try {
            if (!payload) return;
            // open parent by id if available
            if (payload.functionId) {
              const pid = `f${payload.functionId}`;
              setOpenLevel0ItemId(pid);
              // if subfunction name provided, open its child
              if (payload.subfunctions && payload.subfunctions.length) {
                const childName = payload.subfunctions[0].subfunction;
                // find the parent in functionsList
                const parent = functionsList.find((f) => f.id === pid || f.name === payload.function);
                if (parent) {
                  const child = (parent.children || []).find((c) => c.name === childName || c.label === childName);
                  if (child) {
                    // open child by simulating toggle: set open child id in the item's local component by scrolling and letting user expand
                    // We'll expand all so user sees it
                    const s = new Set(functionsList.map((f) => f.id));
                    setOpenLevel0Items(s);
                    setIsAllExpanded(true);
                  }
                }
              }
            }
          } catch (e) {}
        }}
      />
      <ModalAlert visible={modalVisible} title={modalConfig.title} message={modalConfig.message} onClose={() => setModalVisible(false)} />
      <ModalAlert
        visible={confirmVisible}
        title={confirmConfig.title}
        message={confirmConfig.message}
        onClose={() => {
          if (typeof confirmConfig.onCancel === 'function') confirmConfig.onCancel();
          else setConfirmVisible(false);
        }}
        onConfirm={confirmConfig.onConfirm}
        confirmText={confirmConfig.confirmText}
        cancelText={confirmConfig.cancelText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16 },
  title: { fontSize: 18, color: colors.black, marginBottom: 8, ...gothamForWeight(700) },
  subtitle: { color: colors.darkGray },
  actionsRowBelowHeader: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, marginBottom: 8 },
  actionsRow: { flexDirection: 'row', alignItems: 'center' },
  actionBtn: { marginLeft: 8, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#eee' },
  actionText: { color: '#333', ...gothamForWeight(600) },
  dragHandle: { width: 36, alignItems: 'center', justifyContent: 'center', marginRight: 8, paddingTop: 8 },
  listContainer: { paddingBottom: 80 },
});

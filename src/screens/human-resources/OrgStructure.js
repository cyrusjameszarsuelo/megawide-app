import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  ActivityIndicator,
  InteractionManager,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { PinchGestureHandler, State } from 'react-native-gesture-handler';
import colors from '../../theme';
import Toolbar from './Toolbar';
import OrgTree from './orgStructure/OrgTree';
import EditModal from './EditModal';
import PlantillaModal from './PlantillaModal';
import ModalAlert from '../../components/ModalAlert';
import SectionHeader from '../../components/SectionHeader';
import api from '../../services/api';
import { runQuery } from '../../services/db';
import {
  buildTreeFromFlat,
  insertNode as insertNodeUtil,
  updateNode as updateNodeUtil,
  deleteNode as deleteNodeUtil,
  moveNode as moveNodeUtil,
} from './treeUtils';
import sampleData from './sampleOrgData.json';
import { API_URL } from '../../config';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ORG_CACHE_KEY = 'organization_structure';
const ORG_ENDPOINT = '/api/organization-structure';
// Backend endpoint used for updating a single org node (including re-parenting)
const ORG_NODE_ENDPOINT = '/api/org-structure';

// Plantilla endpoints (headcount summary + per-position breakdown)
const HEADCOUNT_ENDPOINT = '/api/get-head-count';
const HEADCOUNT_PER_POSITION_ENDPOINT = '/api/get-count-per-position';

export default function OrgStructure() {
  const [flatData, setFlatData] = useState([]);
  const [tree, setTree] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNode, setSelectedNode] = useState(null);
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingNode, setEditingNode] = useState(null);
  const [modalVisibleCustom, setModalVisibleCustom] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: '', message: '', actions: null });

  // Plantilla modal state
  const [plantillaVisible, setPlantillaVisible] = useState(false);
  const [plantillaLoading, setPlantillaLoading] = useState(false);
  const [plantillaError, setPlantillaError] = useState(null);
  const [orgHeadCount, setOrgHeadCount] = useState(null);
  const [orgHeadCountPerDept, setOrgHeadCountPerDept] = useState(null);
  const [lastFetch, setLastFetch] = useState({
    url: null,
    at: null,
    source: null,
    error: null,
    count: null,
  });
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const scale = useRef(new Animated.Value(1)).current;
  const scaleValueRef = useRef(1);
  const pinchScale = useRef(new Animated.Value(1)).current;
  const pinchRef = useRef(null);
  const chartRef = useRef(null);
  const chartWindowRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: screenWidth, height: screenHeight });
  const dragging = useRef(null);
  const [dropTarget, setDropTarget] = useState(null);
  const dropTargetRef = useRef(null);
  const dropHitTestLastTsRef = useRef(0);
  const dropTargetUpdateScheduledRef = useRef(false);
  const lastTapRef = useRef(0);
  const tapStartRef = useRef(0);
  const lastToggledExpandIdRef = useRef(null);

  const nodeViewsRef = useRef(new Map());
  const pendingCenterRef = useRef({ token: 0, raf: null, timeout: null });

  useEffect(() => {
    // Match FunctionalStructure behavior: seed from cache, then attempt API immediately.
    // This helps in cases where NetInfo initially reports disconnected.
    loadInitial({ mode: 'initial', forceNetwork: true });

     // Prefetch Plantilla data on page load (button should not fetch directly)
     loadPlantillaData({ forceNetwork: true });
  }, []);

  const normalizeHeadcount = useCallback((res) => {
    if (!res) return { data: [], totals: { headcount: 0, filled: 0, vacant: 0 } };

    // Most expected: { data: [...], totals: {...} }
    if (Array.isArray(res.data) && res.totals) return res;

    // Common wrapper: { data: { data: [...], totals: {...} } }
    if (res.data && typeof res.data === 'object' && Array.isArray(res.data.data)) {
      return res.data;
    }

    // Fallback: if the whole response is just the array
    if (Array.isArray(res)) return { data: res, totals: { headcount: 0, filled: 0, vacant: 0 } };

    return { data: Array.isArray(res?.rows) ? res.rows : Array.isArray(res?.items) ? res.items : [], totals: res?.totals || { headcount: 0, filled: 0, vacant: 0 } };
  }, []);

  const normalizePerPosition = useCallback((res) => {
    if (!res) return { data: [] };

    // expected: { data: [...] }
    if (Array.isArray(res.data)) return res;

    // wrapper: { data: { data: [...] } }
    if (res.data && typeof res.data === 'object' && Array.isArray(res.data.data)) return { data: res.data.data };

    // fallback: array response
    if (Array.isArray(res)) return { data: res };

    return { data: Array.isArray(res?.rows) ? res.rows : Array.isArray(res?.items) ? res.items : [] };
  }, []);

  const tryGet = useCallback(async (path) => {
    try {
      return await api.get(path);
    } catch (e) {
      // Some backends may expose these routes without the '/api' prefix.
      if (e?.status === 404 && typeof path === 'string' && path.startsWith('/api/')) {
        return await api.get(path.replace(/^\/api\//, '/'));
      }
      throw e;
    }
  }, []);

  const loadPlantillaData = useCallback(async ({ forceNetwork = false } = {}) => {
    setPlantillaLoading(true);
    setPlantillaError(null);

    try {
      const net = await NetInfo.fetch();
      const shouldTryNetwork = !!(forceNetwork || net.isConnected || net.isInternetReachable);
      if (!shouldTryNetwork) {
        setPlantillaError('No internet connection');
        return;
      }

      const [headCountResRaw, perPosResRaw] = await Promise.all([
        tryGet(HEADCOUNT_ENDPOINT),
        tryGet(HEADCOUNT_PER_POSITION_ENDPOINT),
      ]);

      const headCountRes = normalizeHeadcount(headCountResRaw);
      const perPosRes = normalizePerPosition(perPosResRaw);

      // Helpful debug logs during integration
      try {
        console.log('[Plantilla] headcount response', headCountResRaw);
        console.log('[Plantilla] per-position response', perPosResRaw);
      } catch (e) {}

      setOrgHeadCount(headCountRes);
      setOrgHeadCountPerDept(perPosRes);
    } catch (e) {
      setPlantillaError(e?.message || 'Failed to load Plantilla');
    } finally {
      setPlantillaLoading(false);
    }
  }, [tryGet, normalizeHeadcount, normalizePerPosition]);

  useEffect(() => {
    const id = scale.addListener(({ value }) => {
      scaleValueRef.current = value;
    });
    return () => {
      try { scale.removeListener(id); } catch (e) {}
    };
  }, [scale]);

  const updateChartWindow = useCallback(() => {
    if (!chartRef.current?.measureInWindow) return;
    chartRef.current.measureInWindow((x, y, width, height) => {
      chartWindowRef.current = { x, y, width, height };
      setCanvasSize({ width: Math.max(screenWidth, Math.round(width)), height: Math.max(screenHeight, Math.round(height)) });
    });
  }, []);

  const cancelPendingCenter = useCallback(() => {
    pendingCenterRef.current.token += 1;
    try {
      if (pendingCenterRef.current.raf) cancelAnimationFrame(pendingCenterRef.current.raf);
    } catch (e) {}
    try {
      if (pendingCenterRef.current.timeout) clearTimeout(pendingCenterRef.current.timeout);
    } catch (e) {}
    pendingCenterRef.current.raf = null;
    pendingCenterRef.current.timeout = null;
  }, []);

  const commitPanPosition = useCallback(() => {
    // If an animation is in-flight (native or JS), stop it and commit the current value to the offset.
    // This prevents the next drag from snapping back to a stale offset.
    try {
      pan.stopAnimation();
    } catch (e) {}
    try {
      pan.x.stopAnimation();
    } catch (e) {}
    try {
      pan.y.stopAnimation();
    } catch (e) {}
    try {
      pan.extractOffset();
    } catch (e) {}
  }, [pan, cancelPendingCenter]);

  const registerNodeView = useCallback((id, view) => {
    if (id == null || !view) return;
    nodeViewsRef.current.set(String(id), view);
  }, []);

  const unregisterNodeView = useCallback((id, view) => {
    if (id == null || !view) return;
    const key = String(id);
    const current = nodeViewsRef.current.get(key);
    if (current === view) nodeViewsRef.current.delete(key);
  }, []);

  const centerOnNode = useCallback(
    (id) => {
      if (id == null) return;
      const key = String(id);
      cancelPendingCenter();

      const token = pendingCenterRef.current.token;
      const maxAttempts = 18; // ~18 frames ~= 300ms
      const startTs = Date.now();

      const attempt = (n) => {
        if (pendingCenterRef.current.token !== token) return;
        const nodeView = nodeViewsRef.current.get(key);
        const chartView = chartRef.current;
        if (!nodeView?.measureInWindow || !chartView?.measureInWindow) {
          if (n < maxAttempts) {
            pendingCenterRef.current.raf = requestAnimationFrame(() => attempt(n + 1));
          }
          return;
        }

        // Measure both, then apply a delta pan animation.
        try {
          nodeView.measureInWindow((nx, ny, nw, nh) => {
            if (pendingCenterRef.current.token !== token) return;
            chartView.measureInWindow((cx, cy, cwidth, cheight) => {
              if (pendingCenterRef.current.token !== token) return;

              const nodeCenterX = nx + nw / 2;
              const nodeCenterY = ny + nh / 2;
              const winCenterX = cx + cwidth / 2;
              const winCenterY = cy + cheight / 2;

              const deltaScreenX = winCenterX - nodeCenterX;
              const deltaScreenY = winCenterY - nodeCenterY;

              const currentScale = clamp(scaleValueRef.current || 1, 0.35, 2.5);
              const deltaPanX = deltaScreenX / currentScale;
              const deltaPanY = deltaScreenY / currentScale;

              try {
                pan.stopAnimation();
              } catch (e) {}

              Animated.spring(pan, {
                toValue: { x: deltaPanX, y: deltaPanY },
                useNativeDriver: true,
                speed: 18,
                bounciness: 6,
              }).start(() => {
                try {
                  pan.extractOffset();
                } catch (e) {}
              });

              cancelPendingCenter();
            });
          });
        } catch (e) {
          // If measure fails, retry a bit.
          if (n < maxAttempts) {
            pendingCenterRef.current.raf = requestAnimationFrame(() => attempt(n + 1));
          }
        }
      };

      // Hard timeout safety (prevents late centering).
      pendingCenterRef.current.timeout = setTimeout(() => {
        if (pendingCenterRef.current.token === token && Date.now() - startTs > 900) {
          cancelPendingCenter();
        }
      }, 950);

      pendingCenterRef.current.raf = requestAnimationFrame(() => attempt(0));
    },
    [cancelPendingCenter, pan]
  );

  const onNodeInteraction = useCallback(() => {
    cancelPendingCenter();
    commitPanPosition();
  }, [cancelPendingCenter, commitPanPosition]);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const coerceIdForApi = (value) => {
    if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
    return value;
  };
  const coerceNodeForApi = (node) => {
    if (!node || typeof node !== 'object') return node;
    return {
      ...node,
      id: coerceIdForApi(node.id),
      parentId: coerceIdForApi(node.parentId),
      pid: coerceIdForApi(node.pid),
    };
  };

  const putOrgNode = useCallback(
    async (payload) => {
      // The backend expects a PUT to /organization-structure/update with a body containing at least { id, pid }
      // Use the existing ORG_ENDPOINT base and call the update route.
      try {
        return await api.put(`${ORG_ENDPOINT}/update`, payload);
      } catch (e) {
        // bubble
        throw e;
      }
    },
    []
  );
  const animateScaleTo = (next) => {
    const target = clamp(next, 0.35, 2.5);
    Animated.timing(scale, {
      toValue: target,
      duration: 140,
      useNativeDriver: true,
    }).start();
  };

  // NOTE: PinchGestureHandler expects a function for the event listener.
  // Some RNGH versions throw when given the Animated.event object.
  const onPinchGestureEvent = useCallback((event) => {
    const nextScale = event?.nativeEvent?.scale;
    if (typeof nextScale === 'number') {
      cancelPendingCenter();
      commitPanPosition();
      pinchScale.setValue(nextScale);
    }
  }, [pinchScale, cancelPendingCenter, commitPanPosition]);

  const onPinchStateChange = (event) => {
    const { oldState, scale: gestureScale } = event.nativeEvent || {};
    if (oldState === State.ACTIVE) {
      const next = clamp(scaleValueRef.current * (gestureScale || 1), 0.35, 2.5);
      scale.setValue(next);
      pinchScale.setValue(1);
    }
  };

  const handleZoomIn = () => {
    animateScaleTo(scaleValueRef.current * 1.2);
  };

  const handleZoomOut = () => {
    animateScaleTo(scaleValueRef.current / 1.2);
  };

  const handleZoomReset = () => {
    Animated.parallel([
      Animated.timing(scale, { toValue: 1, duration: 160, useNativeDriver: true }),
      Animated.timing(pan.x, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.timing(pan.y, { toValue: 0, duration: 160, useNativeDriver: true }),
    ]).start(() => {
      try { pan.setOffset({ x: 0, y: 0 }); } catch (e) {}
    });
  };

  const collectExpandableIds = useCallback((node, acc) => {
    if (!node) return acc;
    const hasChildren = !!(node.children && node.children.length > 0);
    if (hasChildren) acc.add(node.id);
    if (hasChildren) {
      for (const c of node.children) collectExpandableIds(c, acc);
    }
    return acc;
  }, []);

  const collectVisibleIds = useCallback(
    (node, expandedSet, acc) => {
      if (!node) return acc;
      acc.add(node.id);
      const hasChildren = !!(node.children && node.children.length > 0);
      const isExpanded = expandedSet.has(node.id);
      if (hasChildren && isExpanded) {
        for (const c of node.children) collectVisibleIds(c, expandedSet, acc);
      }
      return acc;
    },
    []
  );

  const recenterCanvas = useCallback(() => {
    // Without per-node measurements, we can only re-center the canvas to its origin.
    cancelPendingCenter();
    try {
      pan.stopAnimation();
    } catch (e) {}
    try {
      pan.x.stopAnimation();
    } catch (e) {}
    try {
      pan.y.stopAnimation();
    } catch (e) {}

    // IMPORTANT: flatten existing offsets so animating to {0,0} truly reaches origin.
    try {
      pan.flattenOffset();
    } catch (e) {}

    Animated.spring(pan, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: true,
      speed: 18,
      bounciness: 6,
    }).start(() => {
      try {
        pan.extractOffset();
      } catch (e) {}
    });
  }, [pan]);

  const findNodeById = useCallback((node, id) => {
    if (!node) return null;
    if (String(node.id) === String(id)) return node;
    const children = node.children || [];
    for (const c of children) {
      const found = findNodeById(c, id);
      if (found) return found;
    }
    return null;
  }, []);

  const computeAllExpanded = useCallback(() => {
    if (!tree) return false;
    const expandable = collectExpandableIds(tree, new Set());
    if (expandable.size === 0) return false;
    for (const id of expandable) {
      if (!expandedIds.has(id)) return false;
    }
    return true;
  }, [tree, expandedIds, collectExpandableIds]);

  const allExpanded = computeAllExpanded();

  const toggleExpandCollapseAll = useCallback(() => {
    if (!tree) return;
    const nextExpanded = allExpanded ? new Set() : collectExpandableIds(tree, new Set());
    setExpandedIds(nextExpanded);
  }, [tree, allExpanded, collectExpandableIds]);

  const handleRecenter = useCallback(() => {
    updateChartWindow();
    recenterCanvas();
  }, [recenterCanvas, updateChartWindow]);

  const normalizeOrg = useCallback((data) => {
    const apiBase = String(API_URL || '').replace(/\/+$/, '');
    return (data || []).map((item, idx) => {
      const rawImage = item?.image || null;
      const rawAvatarUrl = item?.avatarUrl || null;
      let avatarUrl = null;

      const rawId =
        item?.id ??
        item?.employee_id ??
        item?.employeeId ??
        item?.emp_id ??
        item?.empId ??
        idx;
      const rawParentId =
        item?.pid ??
        item?.parentId ??
        item?.parent_id ??
        item?.parentID ??
        item?.manager_id ??
        item?.managerId ??
        item?.reports_to ??
        item?.reportsTo ??
        null;

      const id = rawId == null ? String(idx) : String(rawId);
      const parentId =
        rawParentId == null || rawParentId === 0 || rawParentId === '0'
          ? null
          : String(rawParentId);

      if (typeof rawImage === 'string' && rawImage.trim().length > 0) {
        const img = rawImage.trim();
        if (/^https?:\/\//i.test(img)) avatarUrl = img;
        else avatarUrl = `${apiBase}/storage/${img.replace(/^\/+/, '')}`;
      } else if (typeof rawAvatarUrl === 'string' && rawAvatarUrl.trim().length > 0) {
        avatarUrl = rawAvatarUrl.trim();
      }

      const firstName = item?.firstname || item?.first_name || '';
      const lastName = item?.lastname || item?.last_name || '';
      const nameFromParts = `${firstName} ${lastName}`.trim();

      // Prefer firstname/lastname when provided (backend `name` may be stale)
      const fullName =
        (nameFromParts.length > 0 ? nameFromParts : null) ||
        item?.full_name ||
        item?.fullName ||
        item?.name ||
        '';
      const title = item?.position || item?.title || item?.job_title || item?.designation || item?.role || '';

      return {
        id,
        parentId,
        name: fullName,
        title,
        avatarUrl,
        metadata: { ...item, _rawId: rawId, _rawParentId: rawParentId },
      };
    });
  }, []);

  async function loadInitial(options = {}) {
    const { mode = 'refresh', forceNetwork = false, showErrors = false } = options;

    if (mode === 'initial') setLoading(true);
    else setRefreshing(true);

    const apiBase = String(API_URL || '').replace(/\/+$/, '');
    const fullUrl = `${apiBase}${ORG_ENDPOINT}`;
    setLastFetch(prev => ({ ...prev, url: fullUrl, error: null }));

    let didSeed = false;
    let lastBuiltTree = null;
    let lastExpandedSet = null;
    try {
      // 1) seed from local cache (offline-first)
      try {
        const cached = await runQuery(`SELECT payload, updated_at FROM cached_resources WHERE key = ?`, [ORG_CACHE_KEY]);
        if (cached && cached.length) {
          const parsed = JSON.parse(cached[0].payload || '[]');
          const normalized = normalizeOrg(parsed);
          setFlatData(normalized);
          const t = buildTreeFromFlat(normalized);
          setTree(t);
          if (t && t.id) setExpandedIds(new Set([t.id]));
          lastBuiltTree = t;
          lastExpandedSet = t && t.id ? new Set([t.id]) : new Set();
          didSeed = true;
          setLastFetch(prev => ({
            ...prev,
            at: prev.at || Date.now(),
            source: prev.source || 'cache',
            error: null,
            count: Array.isArray(parsed) ? parsed.length : null,
          }));
        }
      } catch (e) {
        // ignore cache read failures
      }

      // 2) if online, refresh from API and update cache
      const net = await NetInfo.fetch();
      const shouldTryNetwork = !!(forceNetwork || net.isConnected || net.isInternetReachable);
      if (shouldTryNetwork) {
        try {
          console.log(`[OrgStructure] GET ${fullUrl}`);
          const res = await api.get(ORG_ENDPOINT);
          console.log('[OrgStructure] API response', res);
          let items = [];
          if (Array.isArray(res)) items = res;
          else if (res && Array.isArray(res.data)) items = res.data;
          else if (res && Array.isArray(res.rows)) items = res.rows;
          else if (res && Array.isArray(res.items)) items = res.items;

          // IMPORTANT: update UI state first so cache write failures don't block rendering.
          const now = Date.now();
          const normalized = normalizeOrg(items);
          setFlatData(normalized);
          const t = buildTreeFromFlat(normalized);
          setTree(t);
          if (t && t.id) setExpandedIds(new Set([t.id]));
          lastBuiltTree = t;
          lastExpandedSet = t && t.id ? new Set([t.id]) : new Set();
          didSeed = true;
          setLastFetch({ url: fullUrl, at: now, source: 'api', error: null, count: items.length });

          // Best-effort cache write
          try {
            await runQuery(
              `INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);`,
              [ORG_CACHE_KEY, JSON.stringify(items), now]
            );
          } catch (e) {
            console.warn('[OrgStructure] cache write failed', e?.message || e);
          }
        } catch (e) {
          const msg = e?.message || 'Network request failed';
          console.warn('[OrgStructure] fetch failed', { url: fullUrl, error: msg, status: e?.status, body: e?.body });
          setLastFetch(prev => ({ ...prev, at: prev.at || Date.now(), source: prev.source || (didSeed ? 'cache' : null), error: msg }));
          if (showErrors) {
            setModalConfig({
              title: 'Fetch failed',
              message: `Could not fetch from:\n${fullUrl}\n\n${msg}\n\nTip: if you are on a physical device, set API_URL to your computer's LAN IP (not localhost).`,
              actions: null,
            });
            setModalVisibleCustom(true);
          }
        }
      }

      // 3) final fallback (first run offline) -> sample data
      if (!didSeed) {
        const normalized = normalizeOrg(sampleData);
        setFlatData(normalized);
        const t = buildTreeFromFlat(normalized);
        setTree(t);
        if (t && t.id) setExpandedIds(new Set([t.id]));
        lastBuiltTree = t;
        lastExpandedSet = t && t.id ? new Set([t.id]) : new Set();
        setLastFetch({ url: fullUrl, at: Date.now(), source: 'sample', error: null, count: normalized.length });
      }
    } catch (e) {
      console.warn('Failed to load org-structure', e);
      setFlatData([]);
      setTree(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const clearOrgCache = async () => {
    try {
      await runQuery('DELETE FROM cached_resources WHERE key = ?', [ORG_CACHE_KEY]);
    } catch (e) {
      // ignore
    }
    setFlatData([]);
    setTree(null);
    setExpandedIds(new Set());
    setSelectedNode(null);
    setLastFetch({ url: null, at: null, source: null, error: null, count: null });
    await loadInitial({ mode: 'refresh', forceNetwork: true, showErrors: true });
  };

  const saveNewNode = async node => {
    try {
      const created = await api.post(ORG_ENDPOINT, coerceNodeForApi(node));
      const newFlat = insertNodeUtil(flatData, created);
      setFlatData(newFlat);
      setTree(buildTreeFromFlat(newFlat));
      return created;
    } catch (e) {
      throw e;
    }
  };

  const toggleExpand = useCallback((id) => {
    lastToggledExpandIdRef.current = id;
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // When a node expands, its children may render off-screen (right-side layout + overflow hidden).
  // Expand: fit the toggled subtree so the user immediately sees the children.
  // Collapse: center all currently-visible nodes.
  useEffect(() => {
    if (!tree) return;
    const toggledId = lastToggledExpandIdRef.current;
    if (!toggledId) return;
    lastToggledExpandIdRef.current = null;
    // Without per-node measurements, we can't auto-fit/center on expand/collapse.
  }, [expandedIds, tree]);

  const saveUpdatedNode = async node => {
    try {
      const idForApi = coerceIdForApi(node?.id);

      // Prefer explicit fields from the modal/payload when present, otherwise fall back to legacy fields
      const firstnameFromPayload = node?.firstname ?? node?.metadata?.firstname;
      const lastnameFromPayload = node?.lastname ?? node?.metadata?.lastname;

      // If firstname/lastname not provided, try to split `node.name`
      let firstname = firstnameFromPayload;
      let lastname = lastnameFromPayload;
      if ((!firstname || !lastname) && node?.name) {
        const parts = (node.name || '').trim().split(/\s+/);
        if (!firstname) firstname = parts.shift() || '';
        if (!lastname) lastname = parts.join(' ') || '';
      }

      // Determine parent id (pid) for the payload - prefer explicit `pid`, then `parentId`.
      const pid = coerceIdForApi(node?.pid ?? node?.parentId ?? null);

      const payload = {
        id: idForApi,
        firstname: firstname || '',
        lastname: lastname || '',
        position_title: node?.position_title ?? node?.title ?? node?.position ?? '',
        pid: pid == null ? null : pid,
        user_id: node?.user_id ?? node?.metadata?.user_id ?? node?.metadata?.userId ?? null,
      };

      // Use the controller's update route which expects { id, pid, firstname, lastname, position_title, user_id }
      const updated = await putOrgNode(payload);

      // Merge server response into local normalized node shape and update UI
      const existing = flatData.find(n => String(n.id) === String(idForApi)) || {};

      const merged = {
        id: String(idForApi),
        parentId: payload.pid == null ? null : String(payload.pid),
        name: ((updated && (updated.firstname || updated.lastname))
          ? `${updated.firstname || payload.firstname} ${updated.lastname || payload.lastname}`.trim()
          : (node?.name || existing.name || '')),
        title: updated?.position_title || updated?.position || node?.title || existing.title || '',
        avatarUrl: node?.avatarUrl || existing.avatarUrl,
        metadata: { ...(existing.metadata || {}), ...(updated || {}), firstname: updated?.firstname || payload.firstname, lastname: updated?.lastname || payload.lastname },
      };

      const newFlat = updateNodeUtil(flatData, merged);
      setFlatData(newFlat);
      setTree(buildTreeFromFlat(newFlat));
      return updated;
    } catch (e) {
      throw e;
    }
  };

  const removeNode = useCallback(async (id) => {
    try {
      const idForApi = coerceIdForApi(id);
      await api.del(`${ORG_ENDPOINT}/${idForApi}`);
      const newFlat = deleteNodeUtil(flatData, id);
      setFlatData(newFlat);
      setTree(buildTreeFromFlat(newFlat));
    } catch (e) {
      throw e;
    }
  }, [flatData]);

  const moveNode = useCallback(async ({ id, newParentId, index }) => {
    // optimistic update
    const prev = [...flatData];
    try {
      const newFlat = moveNodeUtil(flatData, id, newParentId, index);
      setFlatData(newFlat);
      setTree(buildTreeFromFlat(newFlat));

      // Ensure the drop target stays expanded so the moved node remains visible.
      if (newParentId != null) {
        setExpandedIds(prevExpanded => {
          const next = new Set(prevExpanded);
          next.add(newParentId);
          return next;
        });
      }

      // Persist by updating the node's parent_id via PUT /api/org-structure/:id
      const moving = flatData.find(n => n.id === id);
      // Build the payload expected by the controller: { id, pid, user_id }
      const payload = {
        id: coerceIdForApi(id),
        pid: newParentId == null ? null : coerceIdForApi(newParentId),
        user_id: null,
      };

      // Persist change via controller. Controller returns validated payload (not full model).
      await putOrgNode(payload);

      // Refresh from server to reconcile authoritative state (recommended by backend behavior).
      try {
        await loadInitial({ mode: 'refresh', forceNetwork: true });
      } catch (e) {
        // If refresh fails, keep optimistic update (we already applied it above), but warn.
        console.warn('[OrgStructure] refresh after move failed', e?.message || e);
      }
    } catch (e) {
      // revert
      setFlatData(prev);
      setTree(buildTreeFromFlat(prev));
      throw e;
    }
  }, [flatData, putOrgNode]);

  // pan/zoom pan responder (also used to track drag-move after NodeCard long-press)
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onPanResponderGrant: () => {
        tapStartRef.current = Date.now();
        cancelPendingCenter();
        commitPanPosition();
      },
      onMoveShouldSetPanResponder: (_, gesture) => {
        if (dragging.current) return true;
        // IMPORTANT: allow PinchGestureHandler to receive 2-finger gestures (Android)
        if (gesture.numberActiveTouches && gesture.numberActiveTouches > 1) return false;
        // Make taps on node controls (e.g. + button) less likely to be swallowed by panning.
        return Math.abs(gesture.dx) > 8 || Math.abs(gesture.dy) > 8;
      },
      onPanResponderMove: (evt, gesture) => {
        if (gesture.numberActiveTouches && gesture.numberActiveTouches > 1) return;
        if (dragging.current) {
          // While dragging a node, interpret movement as drag-move (not canvas pan).
          onDragging({ moveX: gesture.moveX, moveY: gesture.moveY });
          return;
        }
        if (Math.abs(gesture.dx) > 2 || Math.abs(gesture.dy) > 2) cancelPendingCenter();
        pan.x.setValue(gesture.dx);
        pan.y.setValue(gesture.dy);
      },
      onPanResponderRelease: () => {
        if (dragging.current) {
          onEndDrag();
          return;
        }
        pan.extractOffset();
        // Double-tap anywhere on the canvas to re-center.
        const now = Date.now();
        const elapsed = now - (tapStartRef.current || now);
        tapStartRef.current = 0;

        // Consider it a tap if it was quick.
        if (elapsed < 220) {
          const last = lastTapRef.current || 0;
          if (now - last < 320) {
            lastTapRef.current = 0;
            InteractionManager.runAfterInteractions(() => {
              requestAnimationFrame(() => {
                updateChartWindow();
                recenterCanvas();
              });
            });
          } else {
            lastTapRef.current = now;
          }
        }
      }
    })
  ).current;

  // simple search debounce
  const searchTimeout = useRef(null);
  const onSearchChange = q => {
    setSearchQuery(q);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      // highlight/pan to first match
      if (!q) return;
      const match = flatData.find(n => n.name && n.name.toLowerCase().includes(q.toLowerCase()));
      if (match) {
        setSelectedNode(match.id);

        // NOTE: Do not auto-expand/auto-center while typing.
        // Centering is only triggered on explicit suggestion selection to avoid delayed snap-backs.
      }
    }, 250);
  };

  const getAncestorIds = useCallback((id) => {
    const map = new Map(flatData.map(n => [String(n.id), n.parentId == null ? null : String(n.parentId)]));
    const acc = new Set();
    let cur = String(id);
    while (cur != null) {
      const parent = map.get(cur);
      if (!parent) break;
      acc.add(parent);
      cur = parent;
    }
    return acc;
  }, [flatData]);

  const handleAddRoot = useCallback(() => {
    setEditingNode({ parentId: null });
    setEditModalVisible(true);
  }, []);

  const handleAddChild = useCallback((parent) => {
    setEditingNode({ parentId: parent.id });
    setEditModalVisible(true);
  }, []);

  const handleEdit = useCallback((node) => {
    setEditingNode(node);
    setEditModalVisible(true);
  }, []);

  const handleDelete = useCallback((node) => {
    setModalConfig({
      title: 'Delete node',
      message: 'Delete this node and its subtree?',
      actions: [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeNode(node.id) },
      ],
    });
    setModalVisibleCustom(true);
  }, [removeNode]);

  const onSubmitEdit = async payload => {
    setEditModalVisible(false);
    try {
      if (!payload.id) {
        await saveNewNode(payload);
      } else {
        await saveUpdatedNode(payload);
      }
    } catch (e) {
      setModalConfig({ title: 'Error', message: 'Failed to save node', actions: null });
      setModalVisibleCustom(true);
    }
  };

  const scheduleDropTargetStateUpdate = useCallback(() => {
    if (dropTargetUpdateScheduledRef.current) return;
    dropTargetUpdateScheduledRef.current = true;
    requestAnimationFrame(() => {
      dropTargetUpdateScheduledRef.current = false;
      setDropTarget(dropTargetRef.current);
    });
  }, []);

  const onStartDrag = useCallback((node, gestureState) => {
    dragging.current = node.id;
    dropTargetRef.current = null;
    setDropTarget(null);
    dropHitTestLastTsRef.current = 0;
    // gestureState may be null depending on source; safe to ignore
  }, []);

  const onDragging = useCallback((gesture) => {
    if (!dragging.current) return;
    const now = Date.now();
    // Hit test can get expensive for large trees; throttle to reduce JS work.
    if (now - (dropHitTestLastTsRef.current || 0) < 60) return;
    dropHitTestLastTsRef.current = now;

    // Drag/drop re-parenting is disabled (read-only org chart).
  }, [scheduleDropTargetStateUpdate]);

  const onEndDrag = useCallback(async () => {
    const nodeId = dragging.current;
    const targetId = dropTargetRef.current;
    dragging.current = null;
    dropTargetRef.current = null;
    setDropTarget(null);
    if (!targetId || !nodeId) return;
    if (!tree) return;

    // Prevent invalid moves (dropping onto itself or into its own subtree)
    const findNodeById = (node, id) => {
      if (!node) return null;
      if (node.id === id) return node;
      const children = node.children || [];
      for (const c of children) {
        const found = findNodeById(c, id);
        if (found) return found;
      }
      return null;
    };
    const collectSubtreeIds = (node, acc) => {
      if (!node) return acc;
      acc.add(node.id);
      const children = node.children || [];
      for (const c of children) collectSubtreeIds(c, acc);
      return acc;
    };

    const movingNode = findNodeById(tree, nodeId);
    const subtreeIds = movingNode ? collectSubtreeIds(movingNode, new Set()) : new Set([nodeId]);

    if (targetId === nodeId || subtreeIds.has(targetId)) {
      setModalConfig({ title: 'Invalid move', message: 'You cannot move a node under itself (or its descendants).', actions: null });
      setModalVisibleCustom(true);
      return;
    }

    try {
      await moveNode({ id: nodeId, newParentId: targetId, index: 0 });
    } catch (e) {
      setModalConfig({ title: 'Move failed', message: e?.message || 'Could not update parent.', actions: null });
      setModalVisibleCustom(true);
    }
  }, [dropTargetRef, moveNode, tree]);


  return (
    <View style={styles.container}>

      <Toolbar
        searchValue={searchQuery}
        onSearchChange={onSearchChange}
        suggestions={flatData}
        onPlantilla={() => {
          setPlantillaVisible(true);
          if (!plantillaLoading && !orgHeadCount) {
            loadPlantillaData({ forceNetwork: true });
          }
        }}
        onSelectSuggestion={(item) => {
          setSearchQuery(item.name || '');
          setSelectedNode(item.id);

          // Expand ancestors so the node is visible, then center on it.
          const ancestors = getAncestorIds(item.id);
          if (ancestors && ancestors.size > 0) {
            setExpandedIds(prev => {
              const next = new Set(prev);
              for (const a of ancestors) next.add(a);
              return next;
            });
          }

          // After the node becomes visible, measure + pan the canvas to center it.
          InteractionManager.runAfterInteractions(() => {
            requestAnimationFrame(() => {
              centerOnNode(item.id);
            });
          });
        }}
        onRefresh={() => loadInitial({ mode: 'refresh', forceNetwork: true, showErrors: true })}
        expandAllExpanded={allExpanded}
        onToggleExpandAll={toggleExpandCollapseAll}
        onRecenter={handleRecenter}
      />

      <PinchGestureHandler
        ref={pinchRef}
        onGestureEvent={onPinchGestureEvent}
        onHandlerStateChange={onPinchStateChange}
      >
        <View
          ref={chartRef}
          style={styles.chartContainer}
          onLayout={updateChartWindow}
          {...panResponder.panHandlers}
        >
          <Animated.View
            style={[
              styles.zoomable,
              {
                width: canvasSize.width,
                minHeight: canvasSize.height,
                transform: [
                  { translateX: pan.x },
                  { translateY: pan.y },
                  { scale: Animated.multiply(scale, pinchScale) },
                ],
              },
            ]}
          >
            {(loading || refreshing) && <ActivityIndicator />}
            {tree && (
              <OrgTree
                node={tree}
                expandedIds={expandedIds}
                selectedNodeId={selectedNode}
                dropTargetId={dropTarget}
                onToggleExpand={toggleExpand}
                onRegisterNodeView={registerNodeView}
                onUnregisterNodeView={unregisterNodeView}
                onNodeInteraction={onNodeInteraction}
              />
            )}
            {!loading && !tree && <Text style={{ color: colors.darkGray }}>No structure found.</Text>}
          </Animated.View>
        </View>
      </PinchGestureHandler>

      <EditModal
        visible={editModalVisible}
        node={editingNode}
        onClose={() => setEditModalVisible(false)}
        onSubmit={onSubmitEdit}
      />

      <ModalAlert
        visible={modalVisibleCustom}
        title={modalConfig.title}
        message={modalConfig.message}
        actions={modalConfig.actions}
        onClose={() => setModalVisibleCustom(false)}
      />

      <PlantillaModal
        visible={plantillaVisible}
        onClose={() => setPlantillaVisible(false)}
        orgHeadCount={orgHeadCount}
        orgHeadCountPerDept={orgHeadCountPerDept}
        loading={plantillaLoading}
        error={plantillaError}
        onRetry={() => loadPlantillaData({ forceNetwork: true })}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: colors.black, marginBottom: 8 },
  subtitle: { color: colors.darkGray, marginBottom: 12 },
  fetchStatus: { color: colors.darkGray, marginBottom: 8, fontSize: 12 },
  chartContainer: { flex: 1, backgroundColor: 'transparent', overflow: 'hidden' },
  zoomable: { alignItems: 'center', justifyContent: 'flex-start', padding: 12, minHeight: 400 },
});

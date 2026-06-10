import React, { useEffect, useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    LayoutAnimation,
    Animated,
    ActivityIndicator,
    InteractionManager,
} from 'react-native';
import DraggableFlatList from 'react-native-draggable-flatlist';
import ModalDetail from '../../components/ModalDetail';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../theme';
import { gothamForWeight } from '../../utils/fonts';

export default function FunctionalDropdownItem({ data, isOpen, onToggle, level = 0, onRef, searchTargetId, drag, isActive, onReorderChildren, onReorderSubchildren, onEdit, onDelete }) {
    const containerRef = useRef(null);
    const [highlight, setHighlight] = useState(false);
    const scale = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(0)).current;
    const pressedRef = useRef(false);

    useEffect(() => {
        if (onRef && containerRef.current) onRef(containerRef.current);
    }, [onRef]);

    useEffect(() => {
        if (!searchTargetId) return;
        // if target is this parent or one of its children, trigger a brief highlight
        if (searchTargetId === data.id || (data.children || []).some((c) => c.id === searchTargetId)) {
            setHighlight(true);
            const to = setTimeout(() => setHighlight(false), 1800);
            return () => clearTimeout(to);
        }
    }, [searchTargetId, data]);

    useEffect(() => {
        // animate layout change
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }, [isOpen]);

    useEffect(() => {
        // when active (dragging) animate scale and lift (translateY)
        Animated.parallel([
            Animated.timing(scale, {
                toValue: isActive ? 1.04 : 1,
                duration: 160,
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: isActive ? -8 : 0,
                duration: 160,
                useNativeDriver: true,
            }),
        ]).start();
    }, [isActive, scale, translateY]);

    const handlePressIn = () => {
        pressedRef.current = true;
        if (!isActive) {
            Animated.spring(scale, { toValue: 1.02, useNativeDriver: true, speed: 20, bounciness: 0 }).start();
        }
    };

    const handlePressOut = () => {
        pressedRef.current = false;
        if (!isActive) {
            Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 0 }).start();
        }
    };

    const [openChildId, setOpenChildId] = useState(null);
    const [openChildLoadingId, setOpenChildLoadingId] = useState(null);
    const [childrenLoading, setChildrenLoading] = useState(false);
    const childListDragRef = useRef(false);
    const subDragRefs = useRef({});
    const navigation = useNavigation();

    const [detailVisible, setDetailVisible] = useState(false);
    const [detailItem, setDetailItem] = useState(null);

    // Dynamic sizing for nested lists
    const CHILD_ROW_HEIGHT = 72; // approx height per child row (px)
    const CHILD_MAX_HEIGHT = 480; // max height for child list
    const SUB_ROW_HEIGHT = 72; // approx height per subchild row (px)
    const SUB_MAX_HEIGHT = 320; // max height for subchild list
    // Ensure a sensible minimum height so single-line lists remain scrollable
    const CHILD_LIST_MIN_ROWS = 2;
    const SUB_LIST_MIN_ROWS = 2;
    const rawChildHeight = ((data.children || []).length) * CHILD_ROW_HEIGHT;
    const childListMaxHeight = Math.max(Math.min(rawChildHeight, CHILD_MAX_HEIGHT), Math.min(CHILD_ROW_HEIGHT * CHILD_LIST_MIN_ROWS, CHILD_MAX_HEIGHT));

    // When parent `isOpen` changes, wait for interactions/layout to finish
    useEffect(() => {
        if (!isOpen) {
            setChildrenLoading(false);
            return;
        }
        setChildrenLoading(true);
        const interaction = InteractionManager.runAfterInteractions(() => {
            setChildrenLoading(false);
        });
        return () => interaction.cancel && interaction.cancel();
    }, [isOpen]);

    return (
        <Animated.View
            ref={containerRef}
            style={[
                styles.wrapper,
                highlight ? styles.highlight : null,
                isActive ? styles.activeWrapper : null,
                { transform: [{ scale }, { translateY }], zIndex: isActive ? 999 : 0 },
            ]}
            pointerEvents="box-none"
        >
            <TouchableOpacity
                onPress={() => onToggle && onToggle(data.id)}
                onLongPress={() => { if (drag) drag(); }}
                delayLongPress={600}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                accessibilityLabel={`Toggle ${data.name}`}
                style={styles.row}
                onStartShouldSetResponder={() => false}
                onMoveShouldSetResponder={() => false}
                onStartShouldSetResponderCapture={() => false}
                onMoveShouldSetResponderCapture={() => false}
            >
                <View style={styles.titleWrap}>
                    <Text style={styles.title}>{data.name}</Text>
                    {data.description ? <Text style={styles.desc}>{data.description}</Text> : null}
                </View>
                <View style={styles.rightControls}>
                    {level === 0 && typeof onEdit === 'function' ? (
                        <TouchableOpacity onPress={() => onEdit && onEdit(data)} style={{ marginRight: 8 }} accessibilityLabel="Edit">
                            <MaterialIcons name="edit" size={18} color={colors.primary || '#0a84ff'} />
                        </TouchableOpacity>
                    ) : null}
                    {level === 0 && typeof onDelete === 'function' ? (
                        <TouchableOpacity onPress={() => onDelete && onDelete(data)} style={{ marginRight: 8 }} accessibilityLabel="Delete">
                            <MaterialIcons name="delete" size={18} color={'#ff3b30'} />
                        </TouchableOpacity>
                    ) : null}
                    <MaterialIcons
                        name={isOpen ? 'keyboard-arrow-down' : 'keyboard-arrow-right'}
                        size={26}
                        color={colors.primary || '#0a84ff'}
                        style={styles.chev}
                    />
                </View>
            </TouchableOpacity>

            {isOpen ? (
                <View style={styles.childrenWrap}>
                    <DraggableFlatList
                        data={data.children || []}
                        keyExtractor={(i) => i.id}
                        onDragBegin={() => { childListDragRef.current = true; }}
                        containerStyle={{}}
                        nestedScrollEnabled={true}
                        showsVerticalScrollIndicator={false}
                        showsHorizontalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        // allow the children list to grow with content so parent expands
                        renderItem={({ item, index, drag: childDrag, isActive: childActive }) => {
                            const subItemCount = (item.subchildren || []).length;
                            const subComputedHeight = subItemCount * SUB_ROW_HEIGHT;
                            const subListMinHeight = Math.min(SUB_ROW_HEIGHT * SUB_LIST_MIN_ROWS, SUB_MAX_HEIGHT);
                            const subListMaxHeight = Math.max(Math.min(subComputedHeight, SUB_MAX_HEIGHT), subListMinHeight);
                            // Use maxHeight/minHeight instead of a fixed height so wrapped (2+ line) text doesn't get clipped.
                            const subListStyle = { maxHeight: subListMaxHeight, minHeight: subListMinHeight };
                            return (
                                <View key={item.id} style={[styles.childItemWrap]}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            const willOpen = openChildId !== item.id;
                                            setOpenChildId(willOpen ? item.id : null);
                                            if (willOpen) {
                                                setOpenChildLoadingId(item.id);
                                                const inter = InteractionManager.runAfterInteractions(() => {
                                                    setOpenChildLoadingId(null);
                                                });
                                                setTimeout(() => inter.cancel && inter.cancel(), 1000);
                                            } else {
                                                setOpenChildLoadingId(null);
                                            }
                                        }}
                                        onLongPress={() => { if (childDrag) childDrag(); }}
                                        delayLongPress={700}
                                        style={[styles.childItem, childActive ? styles.childActive : null]}
                                        accessible={true}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Toggle ${item.name}`}
                                        accessibilityState={{ expanded: openChildId === item.id }}
                                        accessibilityHint={(item.subchildren || []).length > 0 ? 'Expands to show sub-items' : 'No sub-items to expand'}
                                        onStartShouldSetResponder={() => false}
                                        onMoveShouldSetResponder={() => false}
                                        onStartShouldSetResponderCapture={() => false}
                                        onMoveShouldSetResponderCapture={() => false}
                                    >
                                        <View style={styles.childLeft}>
                                            <View style={styles.childBullet} />
                                        </View>
                                        <View style={styles.childCenter}>
                                            <Text style={styles.childTitle}>{item.name}</Text>
                                        </View>
                                        <View style={styles.childRight}>
                                            {(item.subchildren || []).length > 0 ? (
                                                <MaterialIcons
                                                    name={openChildId === item.id ? 'keyboard-arrow-down' : 'keyboard-arrow-right'}
                                                    size={18}
                                                    color={colors.primary}
                                                    style={styles.childChevron}
                                                />
                                            ) : (
                                                <View style={{ width: 18 }} />
                                            )}
                                        </View>
                                    </TouchableOpacity>

                                    {openChildId === item.id && (item.subchildren || []).length > 0 ? (
                                        <View style={styles.subchildrenWrap}>
                                            {openChildLoadingId === item.id ? (
                                                <View style={styles.loadingWrap}>
                                                    <ActivityIndicator size="small" color={colors.primary || '#0a84ff'} />
                                                </View>
                                            ) : (
                                            <View style={[{ borderWidth: 0, borderColor: 'transparent', borderRadius: 6 }, /* display all subchildren fully (no inner scroll) */ ]}>
                                                {(item.subchildren || []).map((sitem, sindex) => (
                                                    <View key={`${data.id}-${item.id}-${sitem.descriptionId ?? sitem.paramId ?? sindex}`} style={[styles.subchildRow]}>
                                                        <View style={styles.subchildLeft}>
                                                            <MaterialIcons name="chevron-right" size={16} color={'rgba(0,0,0,0.18)'} />
                                                        </View>
                                                        <View style={styles.subchildCenter}>
                                                            <Text style={styles.subchildText}>{sitem.label}</Text>
                                                        </View>
                                                        <View style={styles.subchildRight}>
                                                            <View style={styles.subchildRightInner}>
                                                                <TouchableOpacity style={styles.seeMoreBtn} onPress={() => { setDetailItem(sitem); setDetailVisible(true); }}>
                                                                    <Text style={styles.seeMoreText}>See more</Text>
                                                                </TouchableOpacity>
                                                                <TouchableOpacity
                                                                    accessibilityLabel="Edit description"
                                                                    onPress={() => {
                                                                        try {
                                                                            const childId = item.id;
                                                                            const m = String(childId).match(/c(\d+)$/) || String(childId).match(/f\d+c(\d+)/) || String(childId).match(/(\d+)$/);
                                                                            const subfunctionId = m ? Number(m[1]) : null;
                                                                            setDetailVisible(false);
                                                                            let rootNav = navigation;
                                                                            try {
                                                                                while (rootNav && typeof rootNav.getParent === 'function') {
                                                                                    const p = rootNav.getParent();
                                                                                    if (!p) break;
                                                                                    rootNav = p;
                                                                                }
                                                                            } catch (e) {}
                                                                            if (rootNav && typeof rootNav.navigate === 'function') {
                                                                                rootNav.navigate('Main', { screen: 'ManageDescription', params: { subfunctionId, paramId: sitem.paramId || sitem.param_id || sitem.paramId || null, subfunctionDescriptionId: sitem.descriptionId || null } });
                                                                            } else {
                                                                                navigation.navigate('Main', { screen: 'ManageDescription', params: { subfunctionId, paramId: sitem.paramId || sitem.param_id || sitem.paramId || null, subfunctionDescriptionId: sitem.descriptionId || null } });
                                                                            }
                                                                        } catch (e) {
                                                                            console.warn('Failed to navigate to ManageDescription', e);
                                                                        }
                                                                    }}
                                                                    style={styles.editBtn}
                                                                >
                                                                    <MaterialIcons name="edit" size={18} color={colors.primary} />
                                                                </TouchableOpacity>
                                                            </View>
                                                        </View>
                                                    </View>
                                                ))}
                                            </View>
                                            )}
                                        </View>
                                    ) : null}
                                </View>
                            );
                        }}
                        onDragEnd={({ data: newData }) => {
                            const did = !!childListDragRef.current;
                            childListDragRef.current = false;
                            if (did && onReorderChildren) onReorderChildren(data.id, newData);
                        }}
                    />
                </View>
            ) : null}
            <ModalDetail visible={detailVisible} onClose={() => setDetailVisible(false)} item={detailItem} />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginVertical: 8,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,
    },
    activeWrapper: {
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 10,
        transform: [],
    },
    highlight: { borderColor: '#ffd54f', borderWidth: 2 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    titleWrap: { flex: 1, paddingVertical: 2 },
    title: { fontSize: 14, color: '#222', ...gothamForWeight(400) },
    desc: { color: '#666', marginTop: 6, fontSize: 13 },
    chev: { marginLeft: 12, color: colors.primary || '#0a84ff', fontSize: 18 },
    childrenWrap: { marginTop: 12, paddingLeft: 12, paddingVertical: 8, borderRadius: 8 },
    childItem: {
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#fafafa',
        paddingHorizontal: 8,
        marginBottom: 6,
        flexDirection: 'row',
        alignItems: 'center',
    },
    childActive: { backgroundColor: '#fffde7', shadowColor: '#000', shadowOpacity: 0.12, elevation: 6 },
    subchildrenWrap: { marginTop: 8, paddingLeft: 8, padding: 6, borderRadius: 6 },
    // Add extra leading so 2-line labels have breathing room.
    subchildText: { color: '#555', fontSize: 13, lineHeight: 18, marginTop: 4 },
    subchildRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#eef2f7',
        marginBottom: 6,
    },
    subchildActive: { backgroundColor: '#fffde7' },
    loadingWrap: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
    seeMoreBtn: { paddingHorizontal: 10, paddingVertical: 6 },
    seeMoreText: { color: colors.primary || '#0a84ff', ...gothamForWeight(600) },
    // Add extra leading so wrapped (2-line) subfunction names read better.
    childTitle: { ...gothamForWeight(400), lineHeight: 18 },
    childDesc: { color: '#666', marginTop: 6, fontSize: 12 },
    childLeft: { width: 48, alignItems: 'center', justifyContent: 'center' },
    childBullet: { width: 10, height: 10, borderRadius: 6, backgroundColor: colors.primary },
    childChevron: { marginLeft: 8, opacity: 0.9 },
    childCenter: { flex: 1, paddingHorizontal: 8, justifyContent: 'center' },
    childRight: { width: 36, alignItems: 'flex-end', justifyContent: 'center' },
    iconWrap: { width: 44, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 6 },
    iconCircle: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
    rightControls: { flexDirection: 'row', alignItems: 'center' },
    dragHandle: { marginLeft: 6, opacity: 0.9 },
    // subchild layout
    subchildLeft: { width: 24, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 6 },
    subchildCenter: { flex: 1, paddingLeft: 6 },
    subchildRight: { minWidth: 100, alignItems: 'flex-end', justifyContent: 'center' },
    subchildRightInner: { flexDirection: 'row', alignItems: 'center' },
    editBtn: { paddingHorizontal: 8, paddingVertical: 6 },
});

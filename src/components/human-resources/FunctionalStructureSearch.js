import React, { useMemo, useState, useEffect } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import colors from '../../theme';
import { gothamForWeight } from '../../utils/fonts';

export default function FunctionalStructureSearch({
    functionsList,
    onSelectSuggestion,
    searchTerm,
    setSearchTerm,
    onClear,
    suggestionsMaxHeight = 500,
}) {
    const [showSuggestions, setShowSuggestions] = useState(false);

    function SuggestionRow({ item }) {
        const [titleLines, setTitleLines] = useState(1);
        const [descLines, setDescLines] = useState(0);

        return (
            <TouchableOpacity
                style={styles.suggestionItem}
                activeOpacity={0.75}
                onPress={() => {
                    setSearchTerm(item.name);
                    setShowSuggestions(false);
                    onSelectSuggestion && onSelectSuggestion(item);
                }}
            >
                <View style={styles.itemLeft}>
                    <View style={styles.iconCircle}>
                        <MaterialIcons name={item.type === 'parent' ? 'folder' : 'subdirectory-arrow-right'} size={16} color="#fff" />
                    </View>
                </View>
                <View style={styles.itemCenter}>
                    <Text
                        style={[styles.suggTitle, titleLines > 1 ? styles.suggTitleMulti : null]}
                        numberOfLines={2}
                        onTextLayout={(e) => setTitleLines(e.nativeEvent.lines ? e.nativeEvent.lines.length : 1)}
                    >
                        {item.name}
                    </Text>
                    {item.description ? (
                        <Text
                            style={[styles.suggDesc, descLines > 1 ? styles.suggDescMulti : null]}
                            numberOfLines={2}
                            onTextLayout={(e) => setDescLines(e.nativeEvent.lines ? e.nativeEvent.lines.length : 0)}
                        >
                            {item.description}
                        </Text>
                    ) : null}
                </View>
                <View style={styles.itemRight}>
                    <View style={[styles.typeBadge, item.type === 'parent' ? styles.parentBadge : styles.childBadge]}>
                        <Text style={styles.typeBadgeText}>{item.type === 'parent' ? 'Function' : 'Sub'}</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    }

    useEffect(() => {
        setShowSuggestions(Boolean(searchTerm && searchTerm.length > 0));
    }, [searchTerm]);

    const suggestions = useMemo(() => {
        if (!searchTerm) return [];
        const q = searchTerm.toLowerCase();
        const results = [];
        functionsList.forEach((f) => {
            if (f.name.toLowerCase().includes(q) || (f.description || '').toLowerCase().includes(q)) {
                results.push({ type: 'parent', id: f.id, name: f.name, description: f.description });
            }
            (f.children || []).forEach((c) => {
                if (c.name.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q)) {
                    results.push({ type: 'child', id: c.id, parentId: f.id, name: c.name, description: c.description });
                }
            });
        });
        return results;
    }, [functionsList, searchTerm]);

    return (
        <View style={styles.container}>
            <View style={styles.row}>
                <TextInput
                    placeholder="Search functions or subfunctions"
                    value={searchTerm}
                    onChangeText={(t) => setSearchTerm(t)}
                    style={styles.input}
                    accessibilityLabel="Functional structure search"
                />
                {searchTerm ? (
                    <TouchableOpacity onPress={() => { setSearchTerm(''); onClear && onClear(); }} style={styles.clearBtn} accessibilityLabel="Clear search">
                        <Text style={styles.clearText}>Clear</Text>
                    </TouchableOpacity>
                ) : null}
            </View>

            {showSuggestions && suggestions.length > 0 ? (
                <FlatList
                    data={suggestions}
                    keyExtractor={(i) => `${i.type}-${i.id}`}
                    style={[styles.suggestions, { maxHeight: suggestionsMaxHeight }]}
                    contentContainerStyle={styles.suggestionsContent}
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => <SuggestionRow item={item} />}
                />
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    // keep horizontal padding small so the input aligns with list items
    container: { paddingHorizontal: 4, paddingBottom: 8 },
    row: { flexDirection: 'row', alignItems: 'center' },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 10,
        borderRadius: 8,
        backgroundColor: '#fff',
    },
    clearBtn: { marginLeft: 8 },
    clearText: { color: colors.primary || '#0a84ff' },
    suggestions: {
        marginTop: 8,
        alignSelf: 'stretch',
        borderWidth: 1,
        borderColor: '#e6eef6',
        borderRadius: 12,
        backgroundColor: '#fff',
        paddingVertical: 8,
        paddingHorizontal: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    suggestionsContent: { paddingHorizontal: 0, paddingBottom: 6 },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#fff',
        borderRadius: 10,
        marginBottom: 8,
        // subtle border + shadow
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.04)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    itemLeft: { width: 36, alignItems: 'center', justifyContent: 'center' },
    iconCircle: { width: 32, height: 32, borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
    itemCenter: { flex: 1, paddingHorizontal: 8 },
    itemRight: { marginLeft: 8, alignItems: 'flex-end' },
    typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
    parentBadge: { backgroundColor: colors.secondary },
    childBadge: { backgroundColor: colors.darkGray },
    typeBadgeText: { color: '#fff', fontSize: 11, ...gothamForWeight(700) },
    suggTitle: { color: colors.black, ...gothamForWeight(700) },
    suggDesc: { color: '#666', marginTop: 4, fontSize: 13 },
    suggTitleMulti: { lineHeight: 18 },
    suggDescMulti: { lineHeight: 18 },
});

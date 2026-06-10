import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text } from 'react-native';
import colors from '../../theme';

function ActionButton({ label, onPress, variant = 'secondary', compact = false }) {
  if (typeof onPress !== 'function') return null;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.button,
        compact ? styles.buttonCompact : null,
        variant === 'primary' ? styles.buttonPrimary : null,
        variant === 'danger' ? styles.buttonDanger : null,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.buttonText,
          variant === 'primary' || variant === 'danger' ? styles.buttonTextOn : null,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function Toolbar({
  searchValue,
  onSearchChange,
  onAddRoot,
  expandAllExpanded,
  onToggleExpandAll,
  onRefresh,
  onRecenter,
  onPlantilla,
  suggestions = [],
  onSelectSuggestion,
}) {
  const [showSuggestions, setShowSuggestions] = React.useState(false);

  const handleChange = v => {
    onSearchChange && onSearchChange(v);
    const has = v && String(v).trim().length > 0;
    setShowSuggestions(has);
  };

  const onBlur = () => setTimeout(() => setShowSuggestions(false), 120);

  const filtered = React.useMemo(() => {
    const q = (searchValue || '').toLowerCase();
    if (!q) return [];
    return suggestions.filter(s => (s.name || '').toLowerCase().includes(q));
  }, [searchValue, suggestions]);

  return (
    <View style={styles.toolbar}>
      <View style={styles.searchWrap}>
        <TextInput
          placeholder="Search people..."
          style={styles.search}
          value={searchValue}
          onChangeText={handleChange}
          onBlur={onBlur}
        />
        {searchValue ? (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => {
              handleChange('');
              setTimeout(() => setShowSuggestions(false), 0);
            }}
          >
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        ) : null}

        {showSuggestions && filtered && filtered.length > 0 ? (
          <View style={styles.suggestions}>
            {filtered.slice(0, 20).map(item => (
              <TouchableOpacity
                key={String(item.id)}
                onPress={() => {
                  onSelectSuggestion && onSelectSuggestion(item);
                  setShowSuggestions(false);
                }}
                style={styles.suggestionItem}
              >
                <Text style={styles.suggestionText}>{item.name || '—'}</Text>
                <Text style={styles.suggestionSub}>{item.title || ''}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.buttonRow}>
        <ActionButton
          label="Plantilla"
          onPress={onPlantilla}
          variant="primary"
        />
        <ActionButton
          label={expandAllExpanded ? 'Collapse All' : 'Expand All'}
          onPress={onToggleExpandAll}
        />
        <ActionButton label="Refresh" onPress={onRefresh} />
        <ActionButton label="Center" onPress={onRecenter} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'column', alignItems: 'stretch', gap: 8, marginBottom: 8 },
  search: {
    width: '100%',
    height: 36,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ececec',
    fontSize: 14,
    textAlignVertical: 'center',
    includeFontPadding: false,
    maxHeight: 36,
    // ensure full width of toolbar
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  searchWrap: { position: 'relative', width: '100%' },
  suggestions: { position: 'absolute', left: 0, right: 0, top: 44, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', maxHeight: 300, zIndex: 200, elevation: 6 },
  suggestionItem: { paddingVertical: 8, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#f1f1f1' },
  suggestionText: { fontWeight: '700', color: colors.black },
  suggestionSub: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  clearButton: { position: 'absolute', right: 8, top: 6, height: 24, width: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#f1f1f1' },
  clearText: { fontSize: 12, color: '#6b7280', fontWeight: '700' },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: '#f8fafb',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#eaeaea',
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCompact: {
    minWidth: 56,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-start', gap: 8, marginTop: 8 },
  buttonPrimary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  buttonDanger: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  buttonText: {
    color: colors.black,
    fontWeight: '700',
  },
  buttonTextOn: {
    color: '#fff',
  },
});

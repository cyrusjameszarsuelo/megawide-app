import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { MaterialIcons, Feather, Ionicons, FontAwesome } from '@expo/vector-icons';
import colors from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ICON_SETS = {
  MaterialIcons,
  Feather,
  Ionicons,
  FontAwesome,
};

export default function AppButton({
  title,
  onPress,
  variant = 'solid', // 'solid' | 'outline' | 'ghost'
  size = 'medium', // 'small' | 'medium' | 'large'
  style,
  disabled = false,
  loading = false,
  accessibilityLabel,
  testID,
  icon, // { family: 'MaterialIcons', name: 'add', size?: number, color?: string }
  iconPosition = 'left', // 'left' | 'right'
  colorScheme = 'primary', // 'primary' | 'black'
}) {
  const smallScreen = SCREEN_WIDTH < 360;

  const sizes = {
    small: { paddingVertical: smallScreen ? 6 : 8, paddingHorizontal: 10, fontSize: 13, iconSize: 14 },
    medium: { paddingVertical: smallScreen ? 8 : 10, paddingHorizontal: 12, fontSize: 15, iconSize: 16 },
    large: { paddingVertical: smallScreen ? 10 : 12, paddingHorizontal: 16, fontSize: 17, iconSize: 18 },
  };

  const s = sizes[size] || sizes.medium;

  // determine colors based on scheme
  const scheme = colorScheme === 'black' ? { bg: colors.black, text: colors.white, border: colors.black } : { bg: colors.primary, text: colors.white, border: colors.primary };

  const variantStyle = {
    solid: {
      backgroundColor: disabled ? '#222' : scheme.bg,
      borderWidth: 0,
      textColor: scheme.text,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: disabled ? '#ddd' : scheme.border,
      textColor: disabled ? '#777' : scheme.bg,
    },
    ghost: {
      backgroundColor: 'transparent',
      borderWidth: 0,
      textColor: disabled ? '#777' : scheme.bg,
    },
  }[variant];

  const IconComp = icon && icon.family && ICON_SETS[icon.family] ? ICON_SETS[icon.family] : null;
  const iconSize = (icon && icon.size) || s.iconSize;
  const iconColor = (icon && icon.color) || variantStyle.textColor || scheme.text;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[
        styles.base,
        { paddingVertical: s.paddingVertical, paddingHorizontal: s.paddingHorizontal, borderRadius: 10 },
        variant === 'outline' && { borderColor: variantStyle.borderColor, borderWidth: variantStyle.borderWidth },
        variant === 'solid' && { backgroundColor: variantStyle.backgroundColor },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color={variantStyle.textColor || scheme.text} />
        </View>
      ) : (
        <View style={[styles.row, iconPosition === 'right' && { flexDirection: 'row-reverse' }]}> 
          {IconComp && (
            <IconComp name={icon.name} size={iconSize} color={iconColor} style={styles.iconSpacing} />
          )}
          <Text style={[styles.text, { color: variantStyle.textColor || scheme.text, fontSize: s.fontSize, fontWeight: '600' }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: Platform.select({ ios: 36, android: 36 }),
    borderRadius: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  text: {
    textAlign: 'center',
  },
  loadingWrap: { height: 20, justifyContent: 'center' },
  disabled: { opacity: 0.9 },
  iconSpacing: { marginRight: 8 },
});


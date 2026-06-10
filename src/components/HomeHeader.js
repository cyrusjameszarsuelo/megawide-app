import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import colors from '../theme';
import { MaterialIcons } from '@expo/vector-icons';

export default function HomeHeader({ name = 'Jane', onMenu, title, showGreeting = true }) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Image
          source={require('../../assets/images/Meganet-orig.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Meganet logo"
        />
      </View>

      <View style={styles.center}>
        {title ? (
          <Text style={styles.title}>{title}</Text>
        ) : showGreeting ? (
          <>
            <Text style={styles.greeting}>Good afternoon</Text>
            <Text style={styles.name}>{name}</Text>
          </>
        ) : null}
      </View>

      <TouchableOpacity onPress={onMenu} style={styles.right} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <MaterialIcons name="menu" size={26} color={colors.darkGray} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: 'transparent',
  },
  left: { width: 140, justifyContent: 'center' },
  logo: { width: 120, height: 34 },
  center: { flex: 1, alignItems: 'center' },
  greeting: { fontSize: 13, color: colors.darkGray },
  name: { fontSize: 18, fontWeight: '700', color: colors.black },
  title: { fontSize: 18, fontWeight: '700', color: colors.black },
  right: { width: 44, alignItems: 'flex-end', justifyContent: 'center' },
});

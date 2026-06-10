import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Video, ResizeMode } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../theme';

export default function WelcomeScreen({ navigation }) {
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.root}>
            <StatusBar style="light" />
            <Video
                source={require('../../assets/images/Home Video.mp4')}
                style={StyleSheet.absoluteFillObject}
                resizeMode={ResizeMode.COVER}
                shouldPlay
                isLooping
                isMuted
                volume={0}
            />

            <View style={styles.dimOverlay} pointerEvents="none" />
            <LinearGradient
                pointerEvents="none"
                colors={['rgba(0,0,0,0.85)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0.0)']}
                locations={[0, 0.55, 1]}
                start={{ x: 0.5, y: 1 }}
                end={{ x: 0.5, y: 0 }}
                style={styles.bottomShade}
            />

            <View style={[styles.content, { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 24) }]}>
                <View style={styles.topBrand}>
                    <Image
                        source={require('../../assets/images/Meganet White BG.png')}
                        style={styles.logo}
                        resizeMode="contain"
                        accessibilityLabel="Meganet logo"
                    />
                </View>

                <View style={styles.body}>
                    <View style={styles.bottomContent}>
                        <Text style={styles.welcome}>Welcome</Text>
                        <Text style={styles.tagline}>Your journey starts here, KaMegawide!</Text>

                        <TouchableOpacity
                            style={styles.loginBtn}
                            onPress={() => navigation.navigate('Login')}
                            activeOpacity={0.9}
                        >
                            <Text style={styles.loginBtnText}>Log in</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: '#000'
    },
    dimOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.15)'
    },
    bottomShade: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '60%'
    },
    content: {
        flex: 1,
        paddingHorizontal: 24
    },
    topBrand: {
        alignItems: 'center',
        paddingTop: 24
    },
    logo: {
        width: 180,
        height: 50
    },
    body: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center'
    },
    bottomContent: {
        width: '100%',
        height: '33%',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 18
    },
    welcome: {
        color: colors.white,
        fontSize: 44,
        lineHeight: 50,
        textAlign: 'center',
        marginBottom: 10,
        fontFamily: 'Gotham'
    },
    tagline: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 18,
        fontFamily: 'Gotham'
    },
    loginBtn: {
        backgroundColor: colors.white,
        paddingVertical: 14,
        paddingHorizontal: 34,
        borderRadius: 999,
        minWidth: 140,
        alignItems: 'center'
    },
    loginBtnText: {
        color: colors.black,
        fontSize: 14,
        fontFamily: 'Gotham'
    }
});

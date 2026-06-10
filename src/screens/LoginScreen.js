import React, { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '../theme';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const { signIn, signInEmail, authLoading, authError } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [hasWebAccount, setHasWebAccount] = useState(false);
    const [marketingOptIn, setMarketingOptIn] = useState(false);

    const canSubmitEmail = useMemo(() => {
        return hasWebAccount && !!email.trim() && !!password && !authLoading;
    }, [hasWebAccount, email, password, authLoading]);

    const canSubmitSSO = useMemo(() => {
        return !authLoading;
    }, [authLoading]);

    const handleLogin = async () => {
        if (!canSubmitEmail) return;
        await signInEmail(email.trim(), password);
    };

    const handleSSOLogin = () => {
        if (!canSubmitSSO) return;
        signIn('mobile');
    };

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
                pointerEvents="none"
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

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={[styles.content, { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 24) }]}
            >
                <View style={styles.topBrand}>
                    <Image
                        source={require('../../assets/images/Meganet White BG.png')}
                        style={styles.logo}
                        resizeMode="contain"
                        accessibilityLabel="Megawide logo"
                    />
                </View>

                <View style={styles.body}>
                    <View style={styles.bottomContent}>
                        <Text style={styles.welcome}>Welcome</Text>
                        <Text style={styles.disclaimer}>
                            By clicking “Log in” you confirm that you’ve read and{'\n'}
                            accepted our Terms and Privacy Policy.
                        </Text>

                        <View style={styles.form}>
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Email"
                                placeholderTextColor="rgba(0,0,0,0.45)"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="emailAddress"
                                style={styles.input}
                            />
                            <TextInput
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Password"
                                placeholderTextColor="rgba(0,0,0,0.45)"
                                secureTextEntry
                                textContentType="password"
                                style={styles.input}
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.loginLink, { opacity: canSubmitEmail ? 1 : 0.6 }]}
                            onPress={handleLogin}
                            disabled={!canSubmitEmail}
                            activeOpacity={0.9}
                        >
                            {authLoading ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.loginLinkText}>Log in</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.hr} />

                        <TouchableOpacity
                            style={[styles.ssoBtn, { opacity: canSubmitSSO ? 1 : 0.6 }]}
                            onPress={handleSSOLogin}
                            disabled={!canSubmitSSO}
                            activeOpacity={0.9}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            accessibilityRole="button"
                            accessibilityLabel="Log in with Microsoft 365"
                        >
                            <View style={styles.ssoContent}>
                                <MaterialCommunityIcons name="microsoft" size={18} color={colors.white} />
                                <Text style={styles.ssoText}>Microsoft 365</Text>
                            </View>
                        </TouchableOpacity>

                        <View style={styles.checks}>
                            <TouchableOpacity
                                style={styles.checkRow}
                                activeOpacity={0.9}
                                onPress={() => setHasWebAccount((v) => !v)}
                            >
                                <View style={[styles.checkbox, hasWebAccount && styles.checkboxChecked]}>
                                    {hasWebAccount ? <View style={styles.checkboxInner} /> : null}
                                </View>
                                <Text style={styles.checkText}>Do you have a web account?{'\n'}Sign in using your email address and password.</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.checkRow}
                                activeOpacity={0.9}
                                onPress={() => setMarketingOptIn((v) => !v)}
                            >
                                <View style={[styles.checkbox, marketingOptIn && styles.checkboxChecked]}>
                                    {marketingOptIn ? <View style={styles.checkboxInner} /> : null}
                                </View>
                                <Text style={styles.checkText}>
                                    I agree that MegaNet may use my personal data (except health data) to send
                                    me product or service offerings via email or the Soula app.
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {authError ? <Text style={styles.errorText}>{authError}</Text> : null}
                    </View>
                </View>
            </KeyboardAvoidingView>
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
        justifyContent: 'center',
        alignItems: 'center'
    },
    bottomContent: {
        width: '100%',
        maxWidth: 520,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 6
    },
    welcome: {
        color: colors.white,
        fontSize: 46,
        lineHeight: 52,
        textAlign: 'center',
        marginBottom: 6,
        fontFamily: 'Gotham'
    },
    disclaimer: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 10,
        textAlign: 'center',
        marginBottom: 14,
        paddingHorizontal: 22,
        fontFamily: 'Gotham'
    },
    form: {
        width: '100%',
        alignItems: 'center',
        gap: 14
    },
    input: {
        width: '92%',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 999,
        paddingHorizontal: 18,
        paddingVertical: Platform.OS === 'ios' ? 14 : 12,
        fontSize: 14,
        color: colors.black
    },
    loginLink: {
        marginTop: 18,
        paddingVertical: 10
    },
    loginLinkText: {
        color: colors.white,
        fontSize: 18,
        fontFamily: 'Gotham'
    },
    hr: {
        width: '62%',
        height: StyleSheet.hairlineWidth,
        backgroundColor: 'rgba(255,255,255,0.22)',
        marginTop: 12,
        marginBottom: 6
    },
    ssoBtn: {
        marginTop: 10,
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 999,
        minHeight: 40,
        justifyContent: 'center',
        alignItems: 'center'
    },
    ssoContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    ssoText: {
        color: colors.white,
        fontSize: 14,
        fontFamily: 'Gotham'
    },
    checks: {
        width: '92%',
        marginTop: 18,
        gap: 12
    },
    checkRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12
    },
    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)',
        backgroundColor: 'transparent',
        marginTop: 2
    },
    checkboxChecked: {
        borderColor: 'rgba(255,255,255,0.7)'
    },
    checkboxInner: {
        flex: 1,
        margin: 3,
        backgroundColor: 'rgba(255,255,255,0.85)'
    },
    checkText: {
        flex: 1,
        color: 'rgba(255,255,255,0.70)',
        fontSize: 10,
        lineHeight: 14
    },
    errorText: {
        marginTop: 14,
        color: '#ffd2d2',
        textAlign: 'center',
        maxWidth: 320
    }
});
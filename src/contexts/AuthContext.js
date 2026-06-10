import { createContext, useContext, useEffect, useState } from 'react';
import authService from '../services/auth';
import syncService from '../services/syncService';
import { navigate } from '../navigation/RootNavigation';
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext({
    user: null,
    token: null,
    email: null,
    signOut: () => { },
});

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [email, setEmail] = useState(null);
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState(null);

    function base64UrlDecode(input) {
        try {
            const raw = String(input || '');
            if (!raw) return null;
            const normalized = raw.replace(/-/g, '+').replace(/_/g, '/');
            const padLen = normalized.length % 4;
            const padded = padLen ? normalized + '='.repeat(4 - padLen) : normalized;

            if (typeof globalThis.atob === 'function') {
                return globalThis.atob(padded);
            }
            if (globalThis.Buffer && typeof globalThis.Buffer.from === 'function') {
                return globalThis.Buffer.from(padded, 'base64').toString('utf8');
            }
            return null;
        } catch (e) {
            return null;
        }
    }

    function extractEmailFromToken(jwt) {
        try {
            const parts = String(jwt || '').split('.');
            if (parts.length < 2) return null;
            const decoded = base64UrlDecode(parts[1]);
            if (!decoded) return null;
            const payload = JSON.parse(decoded);
            const candidate =
                payload?.email ||
                payload?.upn ||
                payload?.preferred_username ||
                payload?.preferredUsername ||
                payload?.unique_name ||
                payload?.userPrincipalName ||
                payload?.username ||
                null;
            const asString = candidate == null ? null : String(candidate).trim();
            return asString && asString.includes('@') ? asString : null;
        } catch (e) {
            return null;
        }
    }

    useEffect(() => {
        // on mount, load token if present
        (async () => {
            const t = await authService.getToken();
            if (t) {
                setToken(t);
                // Best-effort derive email from token for SSO sessions
                const derivedEmail = extractEmailFromToken(t);
                if (derivedEmail) {
                    setEmail(derivedEmail);
                    setUser((prev) => prev || { email: derivedEmail });
                }
                // start sync and navigate to Home when token is present on app start
                try {
                    syncService.start();
                } catch (e) {}
                try {
                    navigate('Main', { screen: 'Home' });
                } catch (e) {
                    navigate('Home');
                }
            }
        })();

        // handle initial deep link if app opened via URL
        (async () => {
            const initialUrl = await Linking.getInitialURL();
            if (initialUrl) handleUrl(initialUrl);
        })();

        const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
        return () => sub.remove();
    }, []);

    // start sync if token present
    useEffect(() => {
        if (token) {
            syncService.start();
        } else {
            syncService.stop();
        }
    }, [token]);

    async function handleUrl(url) {
        try {
            const parsed = Linking.parse(url);
            const tokenFromUrl = parsed?.queryParams?.token;
            const emailFromUrl = parsed?.queryParams?.email || parsed?.queryParams?.user || null;
            if (tokenFromUrl) {
                await authService.saveToken(tokenFromUrl);
                setToken(tokenFromUrl);
                setAuthError(null);

                const derivedEmail =
                    (emailFromUrl && String(emailFromUrl).includes('@') ? String(emailFromUrl).trim() : null) ||
                    extractEmailFromToken(tokenFromUrl);
                if (derivedEmail) {
                    setEmail(derivedEmail);
                    setUser((prev) => prev || { email: derivedEmail });
                }

                // Optionally parse user id or other values
                // navigate to Home
                syncService.start();
                // navigate into the Main drawer stack to Home
                try {
                    navigate('Main', { screen: 'Home' });
                } catch (e) {
                    navigate('Home');
                }
            }
        } catch (e) {
            console.warn('Failed handling auth url', e);
        }
    }

    async function signOut() {
        await authService.removeToken();
        setToken(null);
        setUser(null);
        setEmail(null);
        syncService.stop();
        // Login route is inside the Main drawer stack; navigate into it
        try {
            navigate('Main', { screen: 'Login' });
        } catch (e) {
            navigate('Login');
        }
    }

    // import('../config').then(({ API_URL }) => {
    //   // no-op: dynamic import so bundler knows about the file; actual signIn uses API_URL below
    // }).catch(() => {});

    async function signIn(platform = 'mobile') {
        try {
            const { API_URL } = await import('../config');

            const authUrl = `${API_URL.replace(/\/$/, '')}/api/auth/microsoft/redirect?platform=${platform}`;

            console.log("Opening Microsoft Auth:", authUrl);

            await WebBrowser.openAuthSessionAsync(authUrl, 'megawide://auth');
        } catch (e) {
            console.warn('Failed to open auth url', e);
        }
    }

    async function signInEmail(email, password) {
        setAuthLoading(true);
        setAuthError(null);
        try {
            const payload = await authService.loginWithCredentials(email, password);
            if (payload?.token) {
                setToken(payload.token);
                setUser(payload.user ?? null);
                setEmail(
                    payload?.user?.email ||
                    payload?.user?.work_email ||
                    payload?.user?.email_address ||
                    String(email || '').trim() ||
                    extractEmailFromToken(payload.token) ||
                    null
                );
                setAuthLoading(false);
                navigate('Home');
                return { ok: true };
            }
            throw new Error('No token returned');
        } catch (e) {
            setAuthError(e?.message || String(e));
            setAuthLoading(false);
            return { ok: false, error: e };
        }
    }

    const value = { user, token, email, signOut, signIn, signInEmail, authLoading, authError };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;

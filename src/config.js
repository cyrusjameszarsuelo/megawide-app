import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Expo: prefer values from app.json/app.config.js extra, fall back to sensible defaults
const extra = (Constants.expoConfig && Constants.expoConfig.extra) || (Constants.manifest && Constants.manifest.extra) || {};

function getDevHostFromExpo() {
	const hostUri = (Constants.expoConfig && Constants.expoConfig.hostUri) || (Constants.manifest2 && Constants.manifest2.extra && Constants.manifest2.extra.expoClient && Constants.manifest2.extra.expoClient.hostUri) || null;
	const debuggerHost = (Constants.manifest && Constants.manifest.debuggerHost) || null;
	const raw = hostUri || debuggerHost;
	if (!raw || typeof raw !== 'string') return null;

	// hostUri/debuggerHost often looks like "192.168.1.10:19000" (no scheme)
	const host = raw.split('://').pop().split('/')[0];
	const hostname = host.split(':')[0];
	return hostname || null;
}

function rewriteLocalhostApiUrl(rawUrl, devHost) {
	const input = String(rawUrl || '').trim();
	if (!input) return input;

	// If someone explicitly configured localhost, make it usable on emulators/devices.
	// - Android emulator: localhost -> 10.0.2.2
	// - Physical devices: localhost -> Expo dev host IP (if available)
	try {
		const url = new URL(input);
		const host = String(url.hostname || '').toLowerCase();
		if (host === 'localhost' || host === '127.0.0.1') {
			if (Platform.OS === 'android') {
				url.hostname = '10.0.2.2';
			} else if (devHost && devHost !== 'localhost' && devHost !== '127.0.0.1') {
				url.hostname = devHost;
			}
		}
		return url.toString().replace(/\/+$/, '');
	} catch (e) {
		return input.replace(/\/+$/, '');
	}
}

// During development the backend runs on port 8080.
// Android emulator cannot reach host 'localhost' — use 10.0.2.2.
// Physical devices cannot use 'localhost' to reach your computer — derive LAN IP from Expo host when possible.
const devHost = getDevHostFromExpo();
const DEFAULT_API_LOCAL = Platform.select({
	android: devHost ? `http://${devHost}:8080` : 'http://10.0.2.2:8080',
	ios: devHost ? `http://${devHost}:8080` : 'http://localhost:8080',
	default: devHost ? `http://${devHost}:8080` : 'http://localhost:8080',
});

const PROD_API_URL = 'https://hr-portal-backend.portalwebsite.net/public';

const RAW_API_URL = __DEV__
	? (extra.API_URL || extra.apiUrl || extra.VITE_API_URL || DEFAULT_API_LOCAL)
	: (extra.API_URL || extra.apiUrl || extra.VITE_API_URL || PROD_API_URL);
export const API_URL = rewriteLocalhostApiUrl(RAW_API_URL, devHost);
export const APP_SCHEME = extra.APP_SCHEME || extra.appScheme || 'megawide';

export default { API_URL, APP_SCHEME };

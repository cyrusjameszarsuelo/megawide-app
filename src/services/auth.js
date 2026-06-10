import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'api_token';

export async function saveToken(token) {
  if (!token) return;
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function removeToken() {
  return SecureStore.deleteItemAsync(TOKEN_KEY);
}

import { API_URL } from '../config';

export async function loginWithCredentials(email, password) {
  // backend expects POST /api/auth/login with JSON { email, password }
  const api = API_URL.replace(/\/$/, '');
  const url = `${api}/api/auth/login`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const text = await res.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch (e) {
    throw new Error('Invalid JSON response from auth endpoint');
  }

  if (!res.ok) {
    const err = new Error((payload && payload.message) || `Login failed: ${res.status}`);
    err.status = res.status;
    err.body = payload;
    throw err;
  }

  if (payload?.token) await saveToken(payload.token);
  return payload;
}

export default {
  saveToken,
  getToken,
  removeToken,
  loginWithCredentials,
};

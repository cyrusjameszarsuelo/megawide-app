import { API_URL } from '../config';
import * as auth from './auth';
import { navigate } from '../navigation/RootNavigation';

const baseUrl = API_URL.replace(/\/$/, '');

async function request(path, options = {}) {
  const token = await auth.getToken();
  const headers = Object.assign({ 'Accept': 'application/json' }, options.headers || {});
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`, {
    ...options,
    headers,
  });
  let text;
  try {
    text = await res.text();
  } catch (e) {
    console.warn('api: failed to read response text', e);
    text = null;
  }
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = text;
  }

  if (!res.ok) {
    // Log non-OK responses to help debugging (avoid printing full token)
    try {
      console.warn(`api: request failed ${res.status} ${path}`, { status: res.status, body: data });
    } catch (e) {
      // ignore
    }
    // If unauthorized, clear token and navigate to Login so user can re-authenticate
    if (res.status === 401) {
      try {
        await auth.removeToken();
      } catch (e) {
        // ignore
      }
      // navigate to Login if possible (Login is inside the Main drawer stack)
      try {
        navigate('Main', { screen: 'Login' });
      } catch (e) {
        // ignore
      }
    }

    const err = new Error((data && data.message) || `Request failed: ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}

export function get(path, opts) {
  return request(path, { method: 'GET', ...opts });
}

export function post(path, body, opts) {
  return request(path, { method: 'POST', body: JSON.stringify(body), ...opts });
}

export function postForm(path, formData, opts) {
  return request(path, { method: 'POST', body: formData, ...opts });
}

export function put(path, body, opts) {
  return request(path, { method: 'PUT', body: JSON.stringify(body), ...opts });
}

export function del(path, opts) {
  return request(path, { method: 'DELETE', ...opts });
}

export default { get, post, put, del };
